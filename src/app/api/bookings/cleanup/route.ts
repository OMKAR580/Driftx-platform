import { NextResponse } from "next/server";

import { isProduction } from "@/lib/env";
import { releasePendingBookingInventory } from "@/server/bookingInventory";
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
      select: { id: true },
    });

    let cleanedUpCount = 0;

    for (const booking of expiredBookings) {
      const released = await releasePendingBookingInventory(booking.id, "CANCELLED");
      if (released) cleanedUpCount++;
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