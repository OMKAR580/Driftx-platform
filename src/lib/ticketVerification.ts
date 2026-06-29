import crypto from "crypto";

import { prisma } from "@/server/db";
import { requiredEnv } from "@/lib/env";
import { isDevTicketMode } from "@/lib/devTicketStore";

export interface TicketPayload {
  bookingId: string;
  bookingRef: string;
  eventId: string;
  eventName: string;
  attendeeName: string;
  ticketTypeName: string;
  zoneName: string;
  quantity: number;
  paymentStatus: string;
  issuedAt: string;
}

function ticketSecret() {
  return requiredEnv("TICKET_SIGNING_SECRET");
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

export function signTicket(payload: TicketPayload): string {
  const secret = ticketSecret();
  const data = Buffer.from(JSON.stringify(payload)).toString("base64");
  const signature = crypto.createHmac("sha256", secret).update(data).digest("hex");
  return `${data}.${signature}`;
}

export function verifyTicket(token: string): TicketPayload | null {
  try {
    const [data, signature] = token.split(".");
    if (!data || !signature) return null;

    const secret = ticketSecret();
    const expectedSignature = crypto.createHmac("sha256", secret).update(data).digest("hex");
    
    if (!safeEqual(signature, expectedSignature)) return null;

    return JSON.parse(Buffer.from(data, "base64").toString("utf-8")) as TicketPayload;
  } catch {
    return null;
  }
}

export async function verifyTicketToken(token: string): Promise<TicketPayload | null> {
  const payload = verifyTicket(token);
  if (!payload) return null;

  if (isDevTicketMode() && payload.bookingId.startsWith("demo_")) {
    return payload.paymentStatus === "PAID" ? payload : null;
  }

  const booking = await prisma.ticketBooking.findUnique({
    where: { id: payload.bookingId },
    include: { event: true, ticketType: true },
  });

  if (!booking) return null;
  if (booking.bookingRefId !== payload.bookingRef) return null;
  if (booking.paymentStatus !== "SUCCESS" || booking.bookingStatus !== "CONFIRMED") return null;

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
    issuedAt: payload.issuedAt,
  };
}

export function signPaymentSuccessToken(orderId: string): string {
  const secret = ticketSecret();
  const expiresAt = Date.now() + 15 * 60 * 1000;
  const data = Buffer.from(JSON.stringify({ orderId, expiresAt })).toString("base64");
  const signature = crypto.createHmac("sha256", secret).update(data).digest("hex");
  return `${data}.${signature}`;
}

export function verifyPaymentSuccessToken(token: string): string | null {
  try {
    const [data, signature] = token.split(".");
    if (!data || !signature) return null;

    const secret = ticketSecret();
    const expectedSignature = crypto.createHmac("sha256", secret).update(data).digest("hex");
    
    if (!safeEqual(signature, expectedSignature)) return null;

    const payload = JSON.parse(Buffer.from(data, "base64").toString("utf-8"));
    if (payload.expiresAt < Date.now()) return null;

    return payload.orderId;
  } catch {
    return null;
  }
}
