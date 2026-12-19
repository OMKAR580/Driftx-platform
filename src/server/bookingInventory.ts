import type { PaymentStatus } from "@/generated/prisma/client";
import { prisma } from "@/server/db";

export function mergeOrderMetadata(
  existing: unknown,
  patch: Record<string, unknown>,
) {
  const base =
    existing && typeof existing === "object" && !Array.isArray(existing)
      ? (existing as Record<string, unknown>)
      : {};
  return { ...base, ...patch };
}

/**
 * Atomically transitions a PENDING booking to FAILED/CANCELLED and releases its reserved
 * TicketType.sold count without allowing sold to drop below 0.
 */
export async function releasePendingBookingInventory(
  bookingId: string,
  orderStatus: Extract<PaymentStatus, "FAILED" | "CANCELLED" | "EXPIRED"> = "FAILED",
): Promise<boolean> {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.ticketBooking.updateMany({
      where: { id: bookingId, paymentStatus: "PENDING" },
      data: { paymentStatus: orderStatus, bookingStatus: "CANCELLED" },
    });

    if (updated.count !== 1) return false;

    const booking = await tx.ticketBooking.findUnique({
      where: { id: bookingId },
      select: { ticketTypeId: true, quantity: true, paymentOrderId: true },
    });

    if (!booking) return false;

    const ticketType = await tx.ticketType.findUnique({
      where: { id: booking.ticketTypeId },
      select: { sold: true },
    });

    if (ticketType) {
      const nextSold = Math.max(0, ticketType.sold - booking.quantity);
      await tx.ticketType.update({
        where: { id: booking.ticketTypeId },
        data: { sold: nextSold },
      });
    }

    if (booking.paymentOrderId) {
      await tx.paymentOrder.updateMany({
        where: { id: booking.paymentOrderId, status: "PENDING" },
        data: { status: orderStatus },
      });
    }

    return true;
  });
}

