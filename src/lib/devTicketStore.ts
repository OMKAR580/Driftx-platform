import fs from "fs";
import path from "path";
import { nanoid } from "nanoid";

import { isProduction } from "@/lib/env";
import { reportServerError, reportServerWarning } from "@/server/log";
import type { PricingResult } from "@/lib/bookingPricing";

type DevAttendee = {
  fullName: string;
  email: string;
  phone: string;
  city?: string;
  notes?: string;
};

export type DevTicketBooking = {
  id: string;
  bookingRefId: string;
  razorpayOrderId: string;
  attendee: DevAttendee;
  pricing: PricingResult;
  status: "PENDING" | "SUCCESS" | "FAILED";
};

const DEV_STORE_PATH = path.join(process.cwd(), ".devTickets.json");

const globalForDevTickets = globalThis as unknown as {
  __driftxDevTickets?: Map<string, DevTicketBooking>;
};

function loadStore(): Map<string, DevTicketBooking> {
  if (globalForDevTickets.__driftxDevTickets) {
    return globalForDevTickets.__driftxDevTickets;
  }
  const map = new Map<string, DevTicketBooking>();
  try {
    if (fs.existsSync(DEV_STORE_PATH)) {
      const data = fs.readFileSync(DEV_STORE_PATH, "utf-8");
      const parsed = JSON.parse(data) as Record<string, DevTicketBooking>;
      for (const [k, v] of Object.entries(parsed)) {
        map.set(k, v);
      }
    }
  } catch (error) {
    reportServerWarning("Could not read dev store, starting fresh", error);
  }
  globalForDevTickets.__driftxDevTickets = map;
  return map;
}

function persistStore(map: Map<string, DevTicketBooking>) {
  try {
    const obj = Object.fromEntries(map.entries());
    fs.writeFileSync(DEV_STORE_PATH, JSON.stringify(obj, null, 2), "utf-8");
  } catch (error) {
    reportServerError("Failed to write dev ticket store to disk", error);
  }
}

export function isDevTicketMode() {
  return !isProduction();
}

export function createDevTicketBooking({
  razorpayOrderId,
  attendee,
  pricing,
}: {
  razorpayOrderId: string;
  attendee: DevAttendee;
  pricing: PricingResult;
}) {
  const booking: DevTicketBooking = {
    id: `demo_${nanoid(12)}`,
    bookingRefId: `DX-DEMO-${nanoid(6).toUpperCase()}`,
    razorpayOrderId,
    attendee,
    pricing,
    status: "PENDING",
  };

  const store = loadStore();
  store.set(booking.id, booking);
  persistStore(store);
  return booking;
}

export function getDevTicketBooking(bookingId: string) {
  if (!isDevTicketMode() || !bookingId.startsWith("demo_")) return null;
  return loadStore().get(bookingId) ?? null;
}

export function getDevTicketBookingByOrderId(razorpayOrderId: string) {
  if (!isDevTicketMode()) return null;
  for (const booking of loadStore().values()) {
    if (booking.razorpayOrderId === razorpayOrderId) {
      return booking;
    }
  }
  return null;
}

export function markDevTicketBooking(bookingId: string, status: DevTicketBooking["status"]) {
  const store = loadStore();
  const booking = getDevTicketBooking(bookingId);
  if (!booking) return null;
  const updated = { ...booking, status };
  store.set(bookingId, updated);
  persistStore(store);
  return updated;
}
