import { NextResponse } from "next/server";

import { isProduction } from "@/lib/env";
import { prisma } from "@/server/db";
import { reportServerError } from "@/server/log";

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (isProduction() && !cronSecret) {
      return NextResponse.json({ error: "Cleanup job is not configured" }, { status: 503 });
    }

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const expiredBookings = await prisma.ticketBooking.findMany({
      where: {
        paymentStatus: "PENDING",
        paymentOrder: {
          expiresAt: { lt: new Date() },
          status: "PENDING",
        },
      },
      include: {
        paymentOrder: true,
      },
    });

    let cleanedUpCount = 0;

    for (const booking of expiredBookings) {
      if (!booking.paymentOrder) continue;

      await prisma.$transaction(async (tx) => {
        await tx.paymentOrder.update({
          where: { id: booking.paymentOrder!.id },
          data: { status: "CANCELLED" },
        });

        await tx.ticketBooking.update({
          where: { id: booking.id },
          data: {
            paymentStatus: "FAILED",
            bookingStatus: "CANCELLED",
          },
        });

        await tx.ticketType.update({
          where: { id: booking.ticketTypeId },
          data: {
            sold: { decrement: booking.quantity },
          },
        });
      });
      cleanedUpCount++;
    }

    return NextResponse.json({
      success: true,
      message: `Cleaned up ${cleanedUpCount} expired orders`,
      processed: cleanedUpCount,
    });
  } catch (error) {
    reportServerError("Cleanup job failed", error);
    return NextResponse.json({ error: "Cleanup failed" }, { status: 500 });
  }
}