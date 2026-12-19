import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { signTicket } from "@/lib/ticketVerification";
import { sendTicketEmail } from "@/lib/email";
import { requireAdminApi } from "@/server/auth/requireAdmin";
import { reportServerError } from "@/server/log";

export async function POST(req: Request) {
  try {
    const auth = await requireAdminApi();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { bookingId } = await req.json();
    if (!bookingId) {
      return NextResponse.json({ error: "Booking ID is required" }, { status: 400 });
    }

    const booking = await prisma.ticketBooking.findUnique({
      where: { id: bookingId },
      include: { event: true, ticketType: true }
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (booking.paymentStatus !== "SUCCESS") {
      return NextResponse.json({ error: "Cannot resend ticket for unpaid booking" }, { status: 400 });
    }

    const ticketPayload = {
      bookingId: booking.id,
      bookingRef: booking.bookingRefId,
      eventId: booking.eventId,
      eventName: booking.event?.title || "DriftX Event",
      attendeeName: booking.userName,
      ticketTypeName: booking.ticketType?.name || "Ticket",
      zoneName: booking.zoneName,
      quantity: booking.quantity,
      paymentStatus: "PAID",
      issuedAt: new Date().toISOString(),
    };

    const token = signTicket(ticketPayload);
    const emailSent = await sendTicketEmail(ticketPayload, token, booking.email);

    if (!emailSent) {
      return NextResponse.json({ error: "Email provider not configured or failed" }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Email sent successfully" });

  } catch (error: unknown) {
    reportServerError("Admin resend ticket failed", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
