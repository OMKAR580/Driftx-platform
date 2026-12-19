import crypto from "crypto";
import { NextResponse } from "next/server";

import { requiredEnv } from "@/lib/env";
import { mergeOrderMetadata, releasePendingBookingInventory } from "@/server/bookingInventory";
import { prisma } from "@/server/db";
import { reportServerError } from "@/server/log";

type RazorpayWebhookPayload = {
  event?: string;
  payload?: {
    order?: { entity?: { id?: string } };
    payment?: { entity?: { id?: string; order_id?: string } };
  };
};

function timingSafeHexEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left, "hex");
  const rightBuffer = Buffer.from(right, "hex");
  return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

async function releasePendingBookings(paymentOrderId: string) {
  const bookings = await prisma.ticketBooking.findMany({
    where: {
      paymentOrderId,
      paymentStatus: "PENDING",
    },
    select: { id: true },
  });

  for (const booking of bookings) {
    await releasePendingBookingInventory(booking.id, "FAILED");
  }

  await prisma.paymentOrder.updateMany({
    where: { id: paymentOrderId, status: "PENDING" },
    data: { status: "FAILED" },
  });
}

export async function POST(req: Request) {
  const secret = requiredEnv("RAZORPAY_WEBHOOK_SECRET");
  const signature = req.headers.get("x-razorpay-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const rawBody = await req.text();
  const expectedSignature = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");

  if (!timingSafeHexEqual(signature, expectedSignature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let event: RazorpayWebhookPayload;
  try {
    event = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const eventType = event.event;
  const payload = event.payload;

  try {
    if (eventType === "payment.captured" || eventType === "order.paid") {
      const razorpayOrderId = payload?.order?.entity?.id ?? payload?.payment?.entity?.order_id;
      const razorpayPaymentId = payload?.payment?.entity?.id ?? razorpayOrderId;

      if (!razorpayOrderId || !razorpayPaymentId) {
        return NextResponse.json({ error: "Missing payment identifiers" }, { status: 400 });
      }

      await prisma.$transaction(async (tx) => {
        const paymentOrder = await tx.paymentOrder.findUnique({
          where: { providerOrderId: razorpayOrderId },
        });

        if (!paymentOrder) return;
        if (paymentOrder.status === "SUCCESS") return;

        if (paymentOrder.status !== "PENDING") {
          reportServerError("Razorpay payment captured for non-pending order; requires manual review", {
            paymentOrderId: paymentOrder.id,
            razorpayOrderId,
            razorpayPaymentId,
            currentStatus: paymentOrder.status,
          });
          return;
        }

        await tx.paymentOrder.update({
          where: { id: paymentOrder.id },
          data: {
            status: "SUCCESS",
            metadata: mergeOrderMetadata(paymentOrder.metadata, {
              razorpay_payment_id: razorpayPaymentId,
              webhook_event: eventType,
            }) as never,
          },
        });

        await tx.ticketBooking.updateMany({
          where: {
            paymentOrderId: paymentOrder.id,
            paymentStatus: { not: "SUCCESS" },
          },
          data: {
            paymentStatus: "SUCCESS",
            bookingStatus: "CONFIRMED",
          },
        });

        await tx.paymentTransaction.upsert({
          where: { id: `rzp_${razorpayPaymentId}` },
          update: {
            status: "SUCCESS",
            verifiedAt: new Date(),
            rawPayload: event,
          },
          create: {
            id: `rzp_${razorpayPaymentId}`,
            orderId: paymentOrder.id,
            status: "SUCCESS",
            provider: "razorpay",
            providerPaymentId: razorpayPaymentId,
            providerSignature: signature,
            verifiedAt: new Date(),
            rawPayload: event,
          },
        });
      });
    } else if (eventType === "payment.failed") {
      const razorpayOrderId = payload?.payment?.entity?.order_id;
      if (razorpayOrderId) {
        const paymentOrder = await prisma.paymentOrder.findUnique({
          where: { providerOrderId: razorpayOrderId },
          select: { id: true, status: true },
        });

        if (paymentOrder && paymentOrder.status !== "SUCCESS") {
          await releasePendingBookings(paymentOrder.id);
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    reportServerError("Razorpay webhook processing failed", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
