import { NextResponse } from "next/server";
import { notFound } from "next/navigation";

import { signPaymentSuccessToken } from "@/lib/ticketVerification";
import { prisma } from "@/server/db";
import { reportServerError } from "@/server/log";

export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production") notFound();

  try {
    const { orderId, status } = await req.json() as { orderId?: string; status?: "SUCCESS" | "FAILED" };

    if (!orderId || !status) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const paymentOrder = await prisma.paymentOrder.findUnique({
      where: { id: orderId },
    });

    if (!paymentOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.paymentOrder.update({
        where: { id: orderId },
        data: { status },
      });

      await tx.paymentTransaction.create({
        data: {
          orderId,
          status,
          provider: "SIMULATOR",
          providerPaymentId: `SIM_PAY_${Date.now()}`,
          verifiedAt: new Date(),
        },
      });

      const booking = await tx.ticketBooking.findFirst({
        where: { paymentOrderId: orderId },
      });

      if (booking) {
        await tx.ticketBooking.update({
          where: { id: booking.id },
          data: {
            paymentStatus: status,
            bookingStatus: status === "SUCCESS" ? "CONFIRMED" : "CANCELLED",
          },
        });

        if (status === "SUCCESS") {
          await tx.ticketType.update({
            where: { id: booking.ticketTypeId },
            data: {
              sold: { increment: booking.quantity },
            },
          });
        }
      }
    });

    if (status === "SUCCESS") {
      const successToken = signPaymentSuccessToken(orderId);
      return NextResponse.json({ success: true, successToken });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    reportServerError("Webhook simulation failed", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}