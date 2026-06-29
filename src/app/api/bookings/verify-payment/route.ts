import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";

import { sendTicketEmail } from "@/lib/email";
import { getDevTicketBooking, isDevTicketMode, markDevTicketBooking } from "@/lib/devTicketStore";
import { requiredEnv } from "@/lib/env";
import { signTicket, signPaymentSuccessToken, type TicketPayload } from "@/lib/ticketVerification";
import { prisma } from "@/server/db";
import { reportServerError } from "@/server/log";
import { rateLimit } from "@/server/security/rateLimit";

const schema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
  bookingId: z.string().min(1),
});

class PaymentVerifyError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

function clientIp(req: Request) {
  return req.headers.get("x-vercel-forwarded-for") ?? req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

function timingSafeHexEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left, "hex");
  const rightBuffer = Buffer.from(right, "hex");
  return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string) {
  const secret = requiredEnv("RAZORPAY_KEY_SECRET");
  const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
  return timingSafeHexEqual(signature, expected);
}

function isDemoPaymentSignature(paymentId: string, signature: string) {
  return isDevTicketMode() && paymentId.startsWith("pay_demo_") && signature === "dev_checkout";
}

function buildTicketPayload(booking: {
  id: string;
  bookingRefId: string;
  eventId: string;
  userName: string;
  zoneName: string;
  quantity: number;
  event: { title: string };
  ticketType: { name: string };
}): TicketPayload {
  return {
    bookingId: booking.id,
    bookingRef: booking.bookingRefId,
    eventId: booking.eventId,
    eventName: booking.event.title,
    attendeeName: booking.userName,
    ticketTypeName: booking.ticketType.name,
    zoneName: booking.zoneName,
    quantity: booking.quantity,
    paymentStatus: "PAID",
    issuedAt: new Date().toISOString(),
  };
}

function buildDevTicketPayload(booking: NonNullable<ReturnType<typeof getDevTicketBooking>>): TicketPayload {
  return {
    bookingId: booking.id,
    bookingRef: booking.bookingRefId,
    eventId: booking.pricing.eventId,
    eventName: booking.pricing.eventName,
    attendeeName: booking.attendee.fullName,
    ticketTypeName: booking.pricing.ticketTypeName,
    zoneName: booking.pricing.zoneName,
    quantity: booking.pricing.quantity,
    paymentStatus: "PAID",
    issuedAt: new Date().toISOString(),
  };
}

export async function POST(req: Request) {
  const ip = clientIp(req);
  try {
    const json = await req.json().catch(() => null);
    const parsed = schema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request data" }, { status: 400 });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = parsed.data;

    const rl = await rateLimit({ key: `booking-verify:${ip}:${bookingId}`, limit: 40, windowMs: 10 * 60_000 });
    if (!rl.ok) return NextResponse.json({ error: "Rate limited" }, { status: 429 });
    const devBooking = getDevTicketBooking(bookingId);
    const signatureOk =
      Boolean(devBooking) && isDemoPaymentSignature(razorpay_payment_id, razorpay_signature)
        ? true
        : verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);

    if (!signatureOk) {
      if (devBooking?.razorpayOrderId === razorpay_order_id) {
        markDevTicketBooking(bookingId, "FAILED");
        return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
      }

      const booking = await prisma.ticketBooking.findUnique({
        where: { id: bookingId },
        include: { paymentOrder: true },
      });

      const failedPaymentOrder = booking?.paymentOrder;
      if (booking && failedPaymentOrder?.providerOrderId === razorpay_order_id && booking.paymentStatus === "PENDING") {
        const failedBooking = booking;
        await prisma.$transaction(async (tx) => {
          await tx.ticketBooking.update({
            where: { id: bookingId },
            data: { paymentStatus: "FAILED", bookingStatus: "CANCELLED" },
          });

          await tx.ticketType.update({
            where: { id: failedBooking.ticketTypeId },
            data: { sold: { decrement: failedBooking.quantity } },
          });

          await tx.paymentOrder.update({
            where: { id: failedPaymentOrder.id },
            data: { status: "FAILED" },
          });
        });
      }

      return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
    }

    if (devBooking) {
      if (devBooking.razorpayOrderId !== razorpay_order_id) {
        throw new PaymentVerifyError("Booking does not belong to this payment order", 409);
      }

      const paidDevBooking = markDevTicketBooking(bookingId, "SUCCESS") ?? devBooking;
      const ticketPayload = buildDevTicketPayload(paidDevBooking);
      const token = signTicket(ticketPayload);
      const successToken = signPaymentSuccessToken(paidDevBooking.razorpayOrderId);
      const emailSent = await sendTicketEmail(ticketPayload, token, paidDevBooking.attendee.email);

      return NextResponse.json({
        success: true,
        bookingRefId: paidDevBooking.bookingRefId,
        ticketToken: token,
        successToken,
        emailSent,
        devMode: true,
        message: "Demo payment verified and booking confirmed",
      });
    }

    const updatedBooking = await prisma.$transaction(async (tx) => {
      const booking = await tx.ticketBooking.findUnique({
        where: { id: bookingId },
        include: { paymentOrder: true, event: true, ticketType: true },
      });

      if (!booking) throw new PaymentVerifyError("Booking not found", 404);
      if (!booking.paymentOrder) throw new PaymentVerifyError("Payment order not found", 404);
      if (booking.paymentOrder.provider !== "razorpay") {
        throw new PaymentVerifyError("Payment provider mismatch", 409);
      }
      if (booking.paymentOrder.providerOrderId !== razorpay_order_id) {
        throw new PaymentVerifyError("Booking does not belong to this payment order", 409);
      }
      if (booking.paymentOrder.amountPaise !== booking.amount) {
        throw new PaymentVerifyError("Payment amount mismatch", 409);
      }
      if (booking.paymentOrder.status === "FAILED" || booking.paymentOrder.status === "CANCELLED") {
        throw new PaymentVerifyError("Payment order is no longer payable", 409);
      }
      if (booking.paymentOrder.expiresAt && booking.paymentOrder.expiresAt < new Date()) {
        throw new PaymentVerifyError("Payment order has expired", 409);
      }

      if (booking.paymentStatus === "SUCCESS" && booking.bookingStatus === "CONFIRMED") {
        return booking;
      }

      const paidBooking = await tx.ticketBooking.update({
        where: { id: bookingId },
        data: {
          paymentStatus: "SUCCESS",
          bookingStatus: "CONFIRMED",
        },
        include: { event: true, ticketType: true, paymentOrder: true },
      });

      await tx.paymentOrder.update({
        where: { id: booking.paymentOrder.id },
        data: {
          status: "SUCCESS",
          metadata: {
            razorpay_payment_id,
            razorpay_signature,
            verifiedBy: "client-return",
          },
        },
      });

      await tx.paymentTransaction.upsert({
        where: { id: `rzp_${razorpay_payment_id}` },
        update: {
          status: "SUCCESS",
          verifiedAt: new Date(),
        },
        create: {
          id: `rzp_${razorpay_payment_id}`,
          orderId: booking.paymentOrder.id,
          status: "SUCCESS",
          provider: "razorpay",
          providerPaymentId: razorpay_payment_id,
          providerSignature: razorpay_signature,
          verifiedAt: new Date(),
        },
      });

      return paidBooking;
    });

    const providerOrderId = updatedBooking.paymentOrder?.providerOrderId;
    if (!providerOrderId) throw new PaymentVerifyError("Payment order reference missing", 500);

    const ticketPayload = buildTicketPayload(updatedBooking);
    const token = signTicket(ticketPayload);
    const successToken = signPaymentSuccessToken(providerOrderId);
    const emailSent = await sendTicketEmail(ticketPayload, token, updatedBooking.email);

    return NextResponse.json({
      success: true,
      bookingRefId: updatedBooking.bookingRefId,
      ticketToken: token,
      successToken,
      emailSent,
      message: "Payment verified and booking confirmed",
    });
  } catch (error: unknown) {
    reportServerError("Payment verification failed", error);
    if (error instanceof PaymentVerifyError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json({ error: "Verification process failed" }, { status: 500 });
  }
}
