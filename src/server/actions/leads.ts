"use server";

import { z } from "zod";
import { headers } from "next/headers";
import crypto from "node:crypto";

import { requiredEnv } from "@/lib/env";
import { prisma } from "@/server/db";
import { reportServerError } from "@/server/log";
import { rateLimit } from "@/server/security/rateLimit";

const baseSchema = {
  name: z.string().min(2).max(120),
  email: z.string().email().max(320),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(20)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  organization: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  city: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  message: z.string().min(10).max(2500),
  website: z
    .string()
    .optional()
    .or(z.literal("").transform(() => undefined)), // honeypot
};

const inquirySchema = z.object({
  type: z.enum(["GENERAL", "CONTACT", "PROPOSAL", "SPONSOR"]).default("GENERAL"),
  eventType: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  audienceSize: z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : undefined))
    .refine((v) => v === undefined || (Number.isFinite(v) && v >= 0 && v <= 2_000_000), {
      message: "Invalid audience size",
    })
    .optional(),
  eventDate: z
    .string()
    .optional()
    .transform((v) => (v ? new Date(v) : undefined))
    .refine((v) => v === undefined || !Number.isNaN(v.getTime()), {
      message: "Invalid event date",
    })
    .optional(),
  ...baseSchema,
});

const registrationSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(320),
  phone: z.string().trim().min(7).max(20),
  college: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  city: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  selectedEvent: z
    .string()
    .trim()
    .max(160)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  note: z
    .string()
    .trim()
    .max(1400)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  website: z
    .string()
    .optional()
    .or(z.literal("").transform(() => undefined)), // honeypot
});

const bookingSchema = z.object({
  contactName: z.string().min(2).max(120),
  email: z.string().email().max(320),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(20)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  organization: z.string().trim().min(2).max(160),
  eventType: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(80),
  preferredDate: z
    .string()
    .optional()
    .transform((v) => (v ? new Date(v) : undefined))
    .refine((v) => v === undefined || !Number.isNaN(v.getTime()), {
      message: "Invalid preferred date",
    })
    .optional(),
  expectedAudience: z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : undefined))
    .refine((v) => v === undefined || (Number.isFinite(v) && v >= 0 && v <= 2_000_000), {
      message: "Invalid audience size",
    })
    .optional(),
  approximateBudget: z
    .string()
    .trim()
    .max(80)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  notes: z
    .string()
    .trim()
    .max(2500)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  website: z
    .string()
    .optional()
    .or(z.literal("").transform(() => undefined)), // honeypot
});

async function getClientIp() {
  const h = await headers();
  const xf = h.get("x-forwarded-for");
  return xf?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? "unknown";
}

function hashIp(ip: string) {
  const secret = requiredEnv("SESSION_SECRET");
  return crypto.createHmac("sha256", secret).update(ip).digest("hex");
}

type ActionState = { ok: true } | { ok: false; error: string };

const recentSubmissionCache = new Map<string, number>();
const DUPLICATE_WINDOW_MS = 90_000;

function cleanText(value: string | undefined) {
  return value?.replace(/\s+/g, " ").trim();
}

function isLikelyDuplicate(key: string) {
  const now = Date.now();
  if (recentSubmissionCache.size > 500) {
    for (const [k, ts] of recentSubmissionCache.entries()) {
      if (now - ts >= DUPLICATE_WINDOW_MS) {
        recentSubmissionCache.delete(k);
      }
    }
  }
  const existing = recentSubmissionCache.get(key);
  if (existing && now - existing < DUPLICATE_WINDOW_MS) return true;
  recentSubmissionCache.set(key, now);
  return false;
}

export async function createInquiryAction(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  const parsed = inquirySchema.safeParse({
    type: String(formData.get("type") ?? "GENERAL"),
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    organization: String(formData.get("organization") ?? ""),
    city: String(formData.get("city") ?? ""),
    eventType: String(formData.get("eventType") ?? ""),
    audienceSize: String(formData.get("audienceSize") ?? ""),
    eventDate: String(formData.get("eventDate") ?? ""),
    message: String(formData.get("message") ?? ""),
    website: String(formData.get("website") ?? ""),
  });
  if (!parsed.success) return { ok: false, error: "Please check your details and try again." };
  if (parsed.data.website) return { ok: true }; // bot likely

  const dedupeKey = `inq:${parsed.data.email.toLowerCase()}:${cleanText(parsed.data.message)}`;
  if (isLikelyDuplicate(dedupeKey)) return { ok: true };

  const ip = await getClientIp();
  const rl = await rateLimit({ key: `inquiry:${ip}`, limit: 10, windowMs: 10 * 60_000 });
  if (!rl.ok) return { ok: false, error: "Too many submissions. Try again later." };

  const h = await headers();
  try {
    await prisma.inquiry.create({
      data: {
        type: parsed.data.type,
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone,
        organization: parsed.data.organization,
        city: parsed.data.city,
        eventType: parsed.data.eventType,
        audienceSize: parsed.data.audienceSize as unknown as number | undefined,
        eventDate: parsed.data.eventDate,
        message: cleanText(parsed.data.message) ?? parsed.data.message,
        ipHash: ip === "unknown" ? null : hashIp(ip),
        userAgent: h.get("user-agent"),
      },
    });
    return { ok: true };
  } catch (error) {
    reportServerError("Inquiry creation failed", error);
    return { ok: false, error: "Unable to submit right now. Please try again shortly." };
  }
}

export async function createRegistrationAction(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  const parsed = registrationSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    college: String(formData.get("college") ?? ""),
    city: String(formData.get("city") ?? ""),
    selectedEvent: String(formData.get("selectedEvent") ?? ""),
    note: String(formData.get("note") ?? ""),
    website: String(formData.get("website") ?? ""),
  });
  if (!parsed.success) return { ok: false, error: "Please check your details and try again." };
  if (parsed.data.website) return { ok: true };

  const dedupeKey = `reg:${parsed.data.email.toLowerCase()}:${parsed.data.selectedEvent ?? "general"}`;
  if (isLikelyDuplicate(dedupeKey)) return { ok: true };

  const ip = await getClientIp();
  const rl = await rateLimit({ key: `registration:${ip}`, limit: 8, windowMs: 10 * 60_000 });
  if (!rl.ok) return { ok: false, error: "Too many submissions. Try again later." };

  const h = await headers();
  const email = parsed.data.email.toLowerCase();
  const selectedEvent = parsed.data.selectedEvent ?? null;
  try {
    const existing = await prisma.registration.findFirst({
      where: { email, selectedEvent },
      select: { id: true },
    });

    if (existing) {
      await prisma.registration.update({
        where: { id: existing.id },
        data: {
          name: parsed.data.name,
          phone: parsed.data.phone,
          college: parsed.data.college,
          city: parsed.data.city,
          note: parsed.data.note,
          ipHash: ip === "unknown" ? null : hashIp(ip),
          userAgent: h.get("user-agent"),
          status: "NEW",
        },
      });
    } else {
      await prisma.registration.create({
        data: {
          name: parsed.data.name,
          email,
          phone: parsed.data.phone,
          college: parsed.data.college,
          city: parsed.data.city,
          selectedEvent: parsed.data.selectedEvent,
          note: parsed.data.note,
          ipHash: ip === "unknown" ? null : hashIp(ip),
          userAgent: h.get("user-agent"),
        },
      });
    }

    return { ok: true };
  } catch (error) {
    reportServerError("Registration creation failed", error);
    return { ok: false, error: "Unable to submit right now. Please try again shortly." };
  }
}

export async function createBookingAction(
  _prev: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  const parsed = bookingSchema.safeParse({
    contactName: String(formData.get("contactName") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    organization: String(formData.get("organization") ?? ""),
    eventType: String(formData.get("eventType") ?? ""),
    city: String(formData.get("city") ?? ""),
    preferredDate: String(formData.get("preferredDate") ?? ""),
    expectedAudience: String(formData.get("expectedAudience") ?? ""),
    approximateBudget: String(formData.get("approximateBudget") ?? ""),
    notes: String(formData.get("notes") ?? ""),
    website: String(formData.get("website") ?? ""),
  });
  if (!parsed.success) return { ok: false, error: "Please check your details and try again." };
  if (parsed.data.website) return { ok: true };

  const dedupeKey = `book:${parsed.data.email.toLowerCase()}:${parsed.data.organization}:${parsed.data.eventType}`;
  if (isLikelyDuplicate(dedupeKey)) return { ok: true };

  const ip = await getClientIp();
  const rl = await rateLimit({ key: `booking:${ip}`, limit: 6, windowMs: 10 * 60_000 });
  if (!rl.ok) return { ok: false, error: "Too many submissions. Try again later." };

  const h = await headers();
  try {
    await prisma.bookingLead.create({
      data: {
        contactName: parsed.data.contactName,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone,
        organization: parsed.data.organization,
        eventType: parsed.data.eventType,
        city: parsed.data.city,
        preferredDate: parsed.data.preferredDate,
        expectedAudience: parsed.data.expectedAudience as unknown as number | undefined,
        approximateBudget: parsed.data.approximateBudget,
        notes: parsed.data.notes,
        ipHash: ip === "unknown" ? null : hashIp(ip),
        userAgent: h.get("user-agent"),
      },
    });

    return { ok: true };
  } catch (error) {
    reportServerError("Booking lead creation failed", error);
    return { ok: false, error: "Unable to submit right now. Please try again shortly." };
  }
}

