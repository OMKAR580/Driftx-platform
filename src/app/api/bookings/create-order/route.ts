import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { z } from "zod";

import { calculateBookingPrice, calculateMockBookingPrice, type PricingResult } from "@/lib/bookingPricing";
import { createDevTicketBooking, isDevTicketMode } from "@/lib/devTicketStore";
import { isProduction } from "@/lib/env";
import { getRazorpayInstance, getRazorpayPublicKeyId, type RazorpayOrder } from "@/lib/razorpay";
import { releasePendingBookingInventory } from "@/server/bookingInventory";
import { prisma } from "@/server/db";
import { reportServerError } from "@/server/log";
import { rateLimit } from "@/server/security/rateLimit";

const ORDER_EXPIRY_MS = 15 * 60 * 1000;

const generateBookingRef = () => `DX-${nanoid(8).toUpperCase()}`;

const schema = z.object({
  eventId: z.string().min(1).max(120),
  ticketTypeId: z.string().min(1).max(120),
  zoneId: z.string().min(1).max(120),
  quantity: z.number().int().min(1).max(10),
  attendee: z.object({
    fullName: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(320),
    phone: z.string().trim().min(7).max(20),
    city: z.string().trim().max(80).optional(),
    notes: z.string().trim().max(500).optional(),
  }),
});

class BookingOrderError extends Error {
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

function errorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null) {
    const gatewayError = error as { error?: { description?: string; code?: string } };
    if (gatewayError.error?.description) return gatewayError.error.description;
    if (gatewayError.error?.code) return gatewayError.error.code;
  }
  return "Unknown error";
}

function errorStatusCode(error: unknown) {
  return typeof error === "object" && error !== null && "statusCode" in error
    ? Number((error as { statusCode?: unknown }).statusCode)
    : null;
}

function isDatabaseConnectionError(error: unknown) {
  const name = error instanceof Error ? error.name.toLowerCase() : "";
  const message = errorMessage(error).toLowerCase();
  const cause = (error as { cause?: { message?: string; originalMessage?: string } })?.cause;
  const causeMessage = `${cause?.message ?? ""} ${cause?.originalMessage ?? ""}`.toLowerCase();

  return [name, message, causeMessage].some((text) =>
    [
      "driveradaptererror",
      "emaxconnsession",
      "max clients reached",
      "session mode",
      "enotfound",
      "tenant/user",
      "database",
      "connection",
    ].some((needle) => text.includes(needle)),
  );
}

function isTestKeyMode() {
  const keyId = process.env.RAZORPAY_KEY_ID ?? process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "";
  return keyId.startsWith("rzp_test_");
}

function isGatewayOrderError(error: unknown) {
  const message = JSON.stringify(error).toLowerCase();
  return (
    errorStatusCode(error) === 401 ||
    ["authentication failed", "bad_request_error", "network", "fetch", "timeout"].some((needle) =>
      message.includes(needle),
    )
  );
}

async function createPaymentGatewayOrder({
  amount,
  currency,
  receipt,
  notes,
}: {
  amount: number;
  currency: string;
  receipt: string;
  notes: Record<string, string>;
}): Promise<{ order: RazorpayOrder; devGateway: boolean }> {
  try {
    const rzp = await getRazorpayInstance();
    return {
      order: await rzp.orders.create({ amount, currency, receipt, notes }),
      devGateway: false,
    };
  } catch (error) {
    if ((!isDevTicketMode() && !isTestKeyMode()) || !isGatewayOrderError(error)) throw error;

    return {
      order: {
        id: `order_demo_${nanoid(14)}`,
        amount,
        currency,
        status: "created",
      },
      devGateway: true,
    };
  }
}

async function resolvePricing(
  eventId: string,
  ticketTypeId: string,
  zoneId: string,
  quantity: number,
): Promise<{ pricing: PricingResult | null; devMode: boolean }> {
  try {
    return { pricing: await calculateBookingPrice(eventId, ticketTypeId, zoneId, quantity), devMode: false };
  } catch (error) {
    if (isProduction() || !isDatabaseConnectionError(error)) throw error;

    return {
      pricing: calculateMockBookingPrice(eventId, ticketTypeId, zoneId, quantity),
      devMode: true,
    };
  }
}

export async function POST(req: Request) {
  const ip = clientIp(req);

  try {
    const json = await req.json().catch(() => null);
    const parsed = schema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request data", details: parsed.error.format() },
        { status: 400 },
      );
    }

    const { eventId, ticketTypeId, zoneId, quantity, attendee } = parsed.data;
    const email = attendee.email.toLowerCase();

    const rl = await rateLimit({ key: `booking-order:${ip}:${email}`, limit: 20, windowMs: 10 * 60_000 });
    if (!rl.ok) return NextResponse.json({ error: "Rate limited" }, { status: 429 });

    const { pricing, devMode } = await resolvePricing(eventId, ticketTypeId, zoneId, quantity);
    if (!pricing) {
      return NextResponse.json({ error: "Invalid event, ticket type, or zone" }, { status: 400 });
    }

    const bookingRefId = generateBookingRef();
    let bookingId: string;
    let razorpayOrder: RazorpayOrder;
    let usedDevStore = devMode;

    if (devMode) {
      const gatewayResult = await createPaymentGatewayOrder({
        amount: pricing.totalAmountPaise,
        currency: "INR",
        receipt: bookingRefId,
        notes: {
          eventId: pricing.eventId,
          ticketTypeId: pricing.ticketTypeId,
          zoneId: pricing.zoneId,
          bookingRefId,
          customerEmail: email,
        },
      });
      razorpayOrder = gatewayResult.order;
      const devBooking = createDevTicketBooking({
        razorpayOrderId: razorpayOrder.id,
        attendee,
        pricing,
      });
      bookingId = devBooking.id;
    } else {
      let reserved: { bookingId: string; paymentOrderId: string } | null = null;

      try {
        reserved = await prisma.$transaction(async (tx) => {
          const ticketType = await tx.ticketType.findUnique({
            where: { id: pricing.ticketTypeId },
            select: { id: true, capacity: true, sold: true },
          });

          if (!ticketType) throw new BookingOrderError("Ticket type not found", 404);

          const reserveWhere =
            ticketType.capacity > 0
              ? { id: pricing.ticketTypeId, sold: { lte: ticketType.capacity - pricing.quantity } }
              : { id: pricing.ticketTypeId };

          const reservation = await tx.ticketType.updateMany({
            where: reserveWhere,
            data: { sold: { increment: pricing.quantity } },
          });

          if (reservation.count !== 1) {
            throw new BookingOrderError("Not enough tickets available", 409);
          }

          const paymentOrder = await tx.paymentOrder.create({
            data: {
              amountPaise: pricing.totalAmountPaise,
              currency: "INR",
              status: "PENDING",
              purpose: `DriftX Karting Pass: ${pricing.eventName}`,
              customerName: attendee.fullName,
              customerEmail: email,
              customerPhone: attendee.phone,
              provider: "razorpay",
              expiresAt: new Date(Date.now() + ORDER_EXPIRY_MS),
              metadata: {
                bookingRefId,
                eventId: pricing.eventId,
                ticketTypeId: pricing.ticketTypeId,
                zoneId: pricing.zoneId,
                reservedQuantity: pricing.quantity,
              },
            },
          });

          const booking = await tx.ticketBooking.create({
            data: {
              eventId: pricing.eventId,
              ticketTypeId: pricing.ticketTypeId,
              zoneId: pricing.zoneId,
              zoneName: pricing.zoneName,
              quantity: pricing.quantity,
              amount: pricing.totalAmountPaise,
              bookingStatus: "INITIATED",
              paymentStatus: "PENDING",
              userName: attendee.fullName,
              email,
              phone: attendee.phone,
              city: attendee.city ?? "",
              bookingRefId,
              paymentOrderId: paymentOrder.id,
              attendees: {
                create: Array.from({ length: pricing.quantity }, (_, index) => ({
                  name: index === 0 ? attendee.fullName : `Guest ${index + 1} of ${attendee.fullName}`,
                  email: index === 0 ? email : null,
                  phone: index === 0 ? attendee.phone : null,
                })),
              },
            },
          });

          return { bookingId: booking.id, paymentOrderId: paymentOrder.id };
        });
      } catch (error) {
        if (isProduction() || !isDevTicketMode() || !isDatabaseConnectionError(error)) {
          throw error;
        }
        usedDevStore = true;
      }

      if (reserved) {
        try {
          const gatewayResult = await createPaymentGatewayOrder({
            amount: pricing.totalAmountPaise,
            currency: "INR",
            receipt: bookingRefId,
            notes: {
              eventId: pricing.eventId,
              ticketTypeId: pricing.ticketTypeId,
              zoneId: pricing.zoneId,
              bookingRefId,
              customerEmail: email,
            },
          });
          razorpayOrder = gatewayResult.order;

          if (gatewayResult.devGateway) {
            await prisma.paymentOrder.update({
              where: { id: reserved.paymentOrderId },
              data: { providerOrderId: razorpayOrder.id },
            });
            bookingId = reserved.bookingId;
            usedDevStore = true;
          } else {
            await prisma.paymentOrder.update({
              where: { id: reserved.paymentOrderId },
              data: { providerOrderId: razorpayOrder.id },
            });
            bookingId = reserved.bookingId;
          }
        } catch (gatewayError) {
          await releasePendingBookingInventory(reserved.bookingId, "FAILED").catch((releaseErr) => {
            reportServerError("Failed to release reserved inventory after gateway error", releaseErr);
          });
          throw gatewayError;
        }
      } else {
        const gatewayResult = await createPaymentGatewayOrder({
          amount: pricing.totalAmountPaise,
          currency: "INR",
          receipt: bookingRefId,
          notes: {
            eventId: pricing.eventId,
            ticketTypeId: pricing.ticketTypeId,
            zoneId: pricing.zoneId,
            bookingRefId,
            customerEmail: email,
          },
        });
        razorpayOrder = gatewayResult.order;
        const devBooking = createDevTicketBooking({
          razorpayOrderId: razorpayOrder.id,
          attendee,
          pricing,
        });
        bookingId = devBooking.id;
        usedDevStore = true;
      }
    }

    return NextResponse.json({
      razorpayOrderId: razorpayOrder.id,
      amount: pricing.totalAmountPaise,
      currency: "INR",
      bookingId,
      keyId: usedDevStore ? (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? process.env.RAZORPAY_KEY_ID ?? "rzp_test_demo") : getRazorpayPublicKeyId(),
      pricingSummary: pricing,
      devMode: usedDevStore || undefined,
    });
  } catch (error: unknown) {
    reportServerError("Booking creation failed", error);
    if (error instanceof BookingOrderError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    const message = errorMessage(error);
    const safeMessage = message.includes("not configured")
      ? message
      : errorStatusCode(error) === 401
        ? "Razorpay authentication failed. Check RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET."
        : "Unable to create booking order";
    return NextResponse.json({ error: safeMessage }, { status: 500 });
  }
}
