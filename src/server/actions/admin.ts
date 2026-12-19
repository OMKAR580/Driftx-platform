"use server";

import crypto from "crypto";
import path from "path";
import { hash, verify } from "@node-rs/argon2";
import { mkdir, writeFile } from "fs/promises";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { nanoid } from "nanoid";

import { buildMediaTags } from "@/lib/mediaTags";
import { getAdminProfile, getDriverProfiles, removeAdminProfile, upsertAdminProfile, writeDriverProfiles } from "@/server/adminMeta";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/auth/requireAdmin";
import { rateLimit } from "@/server/security/rateLimit";

const leadStatusSchema = z.enum(["NEW", "CONTACTED", "QUALIFIED", "CLOSED", "SPAM"]);
const mediaKindSchema = z.enum(["image", "video"]);
const mediaFitSchema = z.enum(["cover", "contain"]);
const usernameSchema = z.string().regex(/^[a-z0-9][a-z0-9._-]{2,31}$/);
const MAX_MEDIA_UPLOAD_BYTES = 80 * 1024 * 1024;
const MAX_PROFILE_UPLOAD_BYTES = 6 * 1024 * 1024;
const GALLERY_MANAGED_SETTING_KEY = "media.gallery.managed";

const adminProfileSchema = z.object({
  name: z.string().trim().max(90).optional(),
  email: z.string().trim().email().max(320),
  username: usernameSchema.optional(),
});

const adminPasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(8).max(200),
});

const secondaryAdminSchema = z.object({
  name: z.string().trim().max(90).optional(),
  email: z.string().trim().email().max(320),
  username: usernameSchema.optional(),
  password: z.string().min(8).max(200),
});

const driverSchema = z.object({
  name: z.string().trim().min(2).max(110),
  handle: z.string().trim().max(80).optional(),
  city: z.string().trim().max(90).optional(),
  team: z.string().trim().max(120).optional(),
  kartNo: z.string().trim().max(32).optional(),
  category: z.string().trim().max(80).optional(),
  experience: z.string().trim().max(90).optional(),
  podiums: z.coerce.number().int().min(0).max(10000),
  avatarUrl: z.string().trim().max(500).optional(),
  bio: z.string().trim().max(1200).optional(),
  isActive: z.boolean(),
});

const eventSchema = z.object({
  title: z.string().trim().min(3).max(140),
  slug: z.string().trim().min(3).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  location: z.string().trim().min(3).max(180),
  dateTime: z.string().trim().min(1).max(80),
  description: z.string().trim().max(1600).optional(),
  coverImage: z.string().trim().max(500).optional(),
  isActive: z.boolean(),
});

const ticketSchema = z.object({
  eventId: z.string().min(1),
  name: z.string().trim().min(2).max(90),
  description: z.string().trim().max(800).optional(),
  priceRupees: z.coerce.number().min(0).max(500000),
  capacity: z.coerce.number().int().min(0).max(100000),
  sold: z.coerce.number().int().min(0).max(100000),
});

const mediaSchema = z.object({
  kind: mediaKindSchema,
  src: z.string().trim().min(1).max(800),
  alt: z.string().trim().min(2).max(220),
  title: z.string().trim().max(140).optional(),
  label: z.string().trim().max(80).optional(),
  caption: z.string().trim().max(900).optional(),
  poster: z.string().trim().max(800).optional(),
  fit: mediaFitSchema,
  tags: z.string().trim().max(500).optional(),
  isActive: z.boolean(),
});

function boolFromForm(value: FormDataEntryValue | null) {
  return value === "on" || value === "true" || value === "1";
}

function optionalString(value: FormDataEntryValue | null) {
  const text = String(value ?? "").trim();
  return text.length ? text : undefined;
}

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

function parseDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error("Invalid event date/time.");
  return date;
}

function parseTagInput(value?: string) {
  const tags = (value ?? "")
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);
  return Array.from(new Set(["gallery", ...tags]));
}

function getUploadKind(file: File) {
  const extension = path.extname(file.name).toLowerCase();
  const imageExtensions = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
  const videoExtensions = [".mp4", ".webm", ".mov"];

  if (file.type.startsWith("image/") || imageExtensions.includes(extension)) return "image";
  if (file.type.startsWith("video/") || videoExtensions.includes(extension)) return "video";
  return null;
}

function getSafeUploadExtension(file: File, kind: "image" | "video") {
  const extensionByType: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "video/mp4": ".mp4",
    "video/webm": ".webm",
    "video/quicktime": ".mov",
  };
  const extension = extensionByType[file.type] ?? path.extname(file.name).toLowerCase();
  const allowedExtensions = kind === "image"
    ? [".jpg", ".jpeg", ".png", ".webp", ".gif"]
    : [".mp4", ".webm", ".mov"];

  if (allowedExtensions.includes(extension)) return extension;
  return kind === "image" ? ".jpg" : ".mp4";
}

async function saveUploadedFile({
  file,
  allowedKinds,
  maxBytes,
  prefix,
}: {
  file: File;
  allowedKinds: ("image" | "video")[];
  maxBytes: number;
  prefix: string;
}) {
  if (file.size <= 0) throw new Error("Upload file is empty.");
  if (file.size > maxBytes) {
    const maxMb = Math.round(maxBytes / 1024 / 1024);
    throw new Error(`Upload is too large. Keep files under ${maxMb} MB.`);
  }

  const kind = getUploadKind(file);
  if (!kind || !allowedKinds.includes(kind)) {
    throw new Error(
      allowedKinds.length === 1 && allowedKinds[0] === "image"
        ? "Only image uploads are allowed."
        : "Only image and video uploads are allowed.",
    );
  }

  const safeExtension = getSafeUploadExtension(file, kind);
  const fileName = `${prefix}-${Date.now()}-${nanoid(8)}${safeExtension}`;
  const uploadDir = path.join(process.cwd(), "public", "media", "uploads");
  try {
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, fileName), Buffer.from(await file.arrayBuffer()));
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
      throw new Error("Local file uploads are not supported on a read-only filesystem. Use an external media URL or object storage.");
    }
    throw error;
  }

  return {
    kind,
    src: "/media/uploads/" + fileName,
    size: file.size,
    type: file.type,
  };
}

async function markGalleryMediaManaged() {
  await prisma.siteSetting.upsert({
    where: { key: GALLERY_MANAGED_SETTING_KEY },
    update: { value: { managed: true, updatedAt: new Date().toISOString() } as never },
    create: { key: GALLERY_MANAGED_SETTING_KEY, value: { managed: true } as never },
  });
}

function getClientIpFromHeaders(h: Headers) {
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? "unknown";
}

function hashForAudit(value: string) {
  if (!value || value === "unknown") return null;
  return crypto.createHash("sha256").update(value).digest("hex");
}

async function authorizeAdminWrite(action: string) {
  const { user } = await requireAdmin();
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("host");

  if (origin && host) {
    const originHost = new URL(origin).host;
    if (originHost !== host) throw new Error("Blocked cross-origin admin action.");
  }

  const rl = await rateLimit({ key: "admin-write:" + user.id + ":" + action, limit: 90, windowMs: 60_000 });
  if (!rl.ok) throw new Error("Too many admin changes. Try again shortly.");

  return { user, headers: h };
}

async function writeAudit({
  actorAdminId,
  headers: h,
  action,
  targetType,
  targetId,
  detail,
}: {
  actorAdminId: string;
  headers: Headers;
  action: string;
  targetType?: string;
  targetId?: string;
  detail?: Record<string, unknown>;
}) {
  await prisma.auditLog.create({
    data: {
      actorAdminId,
      action,
      targetType,
      targetId,
      detail: detail === undefined ? undefined : (detail as never),
      ipHash: hashForAudit(getClientIpFromHeaders(h)),
      userAgent: h.get("user-agent")?.slice(0, 500) ?? null,
    },
  });
}

function revalidateAdmin() {
  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath("/admin");
  revalidatePath("/admin/events");
  revalidatePath("/admin/media");
  revalidatePath("/admin/drivers");
}

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

function normalizeUsername(value?: string | null) {
  const normalized = value?.trim().toLowerCase().replace(/^@+/, "");
  return normalized || null;
}

function requireSuperAdmin(user: { role: string }) {
  if (user.role !== "SUPERADMIN") throw new Error("Only a super admin can manage admin accounts.");
}


export async function updateAdminProfileAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("admin-profile-update");
  const parsed = adminProfileSchema.parse({
    name: optionalString(formData.get("name")),
    email: formData.get("email"),
    username: normalizeUsername(optionalString(formData.get("username"))) ?? undefined,
  });
  const currentProfile = await getAdminProfile(user.id);
  const avatarFile = formData.get("avatarFile");
  const removeAvatar = boolFromForm(formData.get("removeAvatar"));

  let avatarUrl = removeAvatar ? null : currentProfile.avatarUrl;
  if (avatarFile instanceof File && avatarFile.size > 0) {
    const upload = await saveUploadedFile({
      file: avatarFile,
      allowedKinds: ["image"],
      maxBytes: MAX_PROFILE_UPLOAD_BYTES,
      prefix: "profile",
    });
    avatarUrl = upload.src;
  }

  const email = normalizeEmail(parsed.email);
  const username = parsed.username ?? null;
  await prisma.adminUser.update({ where: { id: user.id }, data: { email, username } });
  await upsertAdminProfile(user.id, {
    name: parsed.name ?? null,
    avatarUrl,
  });

  await writeAudit({
    actorAdminId: user.id,
    headers: h,
    action: "admin.profile.update",
    targetType: "AdminUser",
    targetId: user.id,
    detail: { email, username, avatarUpdated: avatarFile instanceof File && avatarFile.size > 0, avatarRemoved: removeAvatar },
  });
  revalidatePath("/admin");
}

export async function updateAdminPasswordAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("admin-password-update");
  const parsed = adminPasswordSchema.parse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
  });

  const freshUser = await prisma.adminUser.findUnique({ where: { id: user.id } });
  if (!freshUser) throw new Error("Admin account not found.");

  const currentOk = await verify(freshUser.passwordHash, parsed.currentPassword);
  if (!currentOk) throw new Error("Current password is incorrect.");

  await prisma.adminUser.update({
    where: { id: user.id },
    data: {
      passwordHash: await hash(parsed.newPassword, { memoryCost: 19456, timeCost: 2, parallelism: 1 }),
    },
  });

  await writeAudit({ actorAdminId: user.id, headers: h, action: "admin.password.update", targetType: "AdminUser", targetId: user.id });
  revalidatePath("/admin");
}

export async function createSecondaryAdminAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("admin-create-secondary");
  requireSuperAdmin(user);

  const parsed = secondaryAdminSchema.parse({
    name: optionalString(formData.get("name")),
    email: formData.get("email"),
    username: normalizeUsername(optionalString(formData.get("username"))) ?? undefined,
    password: formData.get("password"),
  });

  const email = normalizeEmail(parsed.email);
  const username = parsed.username ?? null;
  const created = await prisma.adminUser.create({
    data: {
      email,
      username,
      passwordHash: await hash(parsed.password, { memoryCost: 19456, timeCost: 2, parallelism: 1 }),
      role: "ADMIN",
      isActive: true,
    },
  });
  await upsertAdminProfile(created.id, { name: parsed.name ?? null, avatarUrl: null });

  await writeAudit({ actorAdminId: user.id, headers: h, action: "admin.secondary.create", targetType: "AdminUser", targetId: created.id, detail: { email, username } });
  revalidatePath("/admin");
}

export async function deleteAdminAccountAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("admin-delete-account");
  requireSuperAdmin(user);

  const id = String(formData.get("id") ?? "");
  if (!id || id === user.id) throw new Error("You cannot delete the signed-in admin account.");

  const target = await prisma.adminUser.findUnique({ where: { id } });
  if (!target) return;

  const activeAdminCount = await prisma.adminUser.count({ where: { isActive: true } });
  if (activeAdminCount <= 1) throw new Error("At least one active admin account must remain.");

  await prisma.adminUser.delete({ where: { id } });
  await removeAdminProfile(id);
  await writeAudit({ actorAdminId: user.id, headers: h, action: "admin.account.delete", targetType: "AdminUser", targetId: id, detail: { email: target.email } });
  revalidatePath("/admin");
}

function driverPayloadFromForm(formData: FormData) {
  const parsed = driverSchema.parse({
    name: formData.get("name"),
    handle: optionalString(formData.get("handle")),
    city: optionalString(formData.get("city")),
    team: optionalString(formData.get("team")),
    kartNo: optionalString(formData.get("kartNo")),
    category: optionalString(formData.get("category")),
    experience: optionalString(formData.get("experience")),
    podiums: formData.get("podiums") ?? 0,
    avatarUrl: optionalString(formData.get("avatarUrl")),
    bio: optionalString(formData.get("bio")),
    isActive: boolFromForm(formData.get("isActive")),
  });

  return {
    name: parsed.name,
    handle: parsed.handle ?? null,
    city: parsed.city ?? null,
    team: parsed.team ?? null,
    kartNo: parsed.kartNo ?? null,
    category: parsed.category ?? null,
    experience: parsed.experience ?? null,
    podiums: parsed.podiums,
    avatarUrl: parsed.avatarUrl ?? null,
    bio: parsed.bio ?? null,
    isActive: parsed.isActive,
  };
}

export async function createDriverAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("driver-create");
  const payload = driverPayloadFromForm(formData);
  const now = new Date().toISOString();
  const driver = { id: nanoid(10), createdAt: now, updatedAt: now, ...payload };
  const drivers = await getDriverProfiles();

  await writeDriverProfiles([driver, ...drivers]);
  await writeAudit({ actorAdminId: user.id, headers: h, action: "driver.create", targetType: "DriverProfile", targetId: driver.id, detail: { name: driver.name } });
  revalidateAdmin();
}

export async function updateDriverAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("driver-update");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const payload = driverPayloadFromForm(formData);
  const drivers = await getDriverProfiles();
  const updatedAt = new Date().toISOString();
  const updatedDrivers = drivers.map((driver) =>
    driver.id === id ? { ...driver, ...payload, updatedAt } : driver,
  );

  await writeDriverProfiles(updatedDrivers);
  await writeAudit({ actorAdminId: user.id, headers: h, action: "driver.update", targetType: "DriverProfile", targetId: id, detail: { name: payload.name } });
  revalidateAdmin();
}

export async function removeDriverAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("driver-remove");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const drivers = await getDriverProfiles();
  const driver = drivers.find((item) => item.id === id);
  if (!driver) return;

  await writeDriverProfiles(drivers.filter((item) => item.id !== id));
  await writeAudit({ actorAdminId: user.id, headers: h, action: "driver.delete", targetType: "DriverProfile", targetId: id, detail: { name: driver.name } });
  revalidateAdmin();
}
export async function updateInquiryStatusAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("inquiry-status");
  const id = String(formData.get("id") ?? "");
  const status = leadStatusSchema.safeParse(String(formData.get("status") ?? ""));
  if (!id || !status.success) return;
  await prisma.inquiry.update({ where: { id }, data: { status: status.data } });
  await writeAudit({ actorAdminId: user.id, headers: h, action: "inquiry.status.update", targetType: "Inquiry", targetId: id, detail: { status: status.data } });
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
}

export async function updateRegistrationStatusAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("registration-status");
  const id = String(formData.get("id") ?? "");
  const status = leadStatusSchema.safeParse(String(formData.get("status") ?? ""));
  if (!id || !status.success) return;
  await prisma.registration.update({ where: { id }, data: { status: status.data } });
  await writeAudit({ actorAdminId: user.id, headers: h, action: "registration.status.update", targetType: "Registration", targetId: id, detail: { status: status.data } });
  revalidatePath("/admin/registrations");
  revalidatePath("/admin");
}

export async function updateBookingStatusAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("booking-lead-status");
  const id = String(formData.get("id") ?? "");
  const status = leadStatusSchema.safeParse(String(formData.get("status") ?? ""));
  if (!id || !status.success) return;
  await prisma.bookingLead.update({ where: { id }, data: { status: status.data } });
  await writeAudit({ actorAdminId: user.id, headers: h, action: "bookingLead.status.update", targetType: "BookingLead", targetId: id, detail: { status: status.data } });
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
}

export async function createEventAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("event-create");
  const parsed = eventSchema.parse({
    title: formData.get("title"),
    slug: optionalString(formData.get("slug")) ?? toSlug(String(formData.get("title") ?? "")),
    location: formData.get("location"),
    dateTime: formData.get("dateTime"),
    description: optionalString(formData.get("description")),
    coverImage: optionalString(formData.get("coverImage")),
    isActive: boolFromForm(formData.get("isActive")),
  });

  const event = await prisma.event.create({
    data: {
      title: parsed.title,
      slug: parsed.slug,
      location: parsed.location,
      date: parseDateTime(parsed.dateTime),
      description: parsed.description,
      coverImage: parsed.coverImage,
      isActive: parsed.isActive,
    },
  });

  await writeAudit({ actorAdminId: user.id, headers: h, action: "event.create", targetType: "Event", targetId: event.id, detail: { title: event.title } });
  revalidateAdmin();
}

export async function updateEventAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("event-update");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const parsed = eventSchema.parse({
    title: formData.get("title"),
    slug: optionalString(formData.get("slug")) ?? toSlug(String(formData.get("title") ?? "")),
    location: formData.get("location"),
    dateTime: formData.get("dateTime"),
    description: optionalString(formData.get("description")),
    coverImage: optionalString(formData.get("coverImage")),
    isActive: boolFromForm(formData.get("isActive")),
  });

  await prisma.event.update({
    where: { id },
    data: {
      title: parsed.title,
      slug: parsed.slug,
      location: parsed.location,
      date: parseDateTime(parsed.dateTime),
      description: parsed.description,
      coverImage: parsed.coverImage,
      isActive: parsed.isActive,
    },
  });

  await writeAudit({ actorAdminId: user.id, headers: h, action: "event.update", targetType: "Event", targetId: id, detail: { title: parsed.title } });
  revalidateAdmin();
}

export async function removeEventAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("event-remove");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const bookingCount = await prisma.ticketBooking.count({ where: { eventId: id } });
  if (bookingCount > 0) {
    await prisma.event.update({ where: { id }, data: { isActive: false } });
    await writeAudit({ actorAdminId: user.id, headers: h, action: "event.archive", targetType: "Event", targetId: id, detail: { bookingCount } });
  } else {
    await prisma.event.delete({ where: { id } });
    await writeAudit({ actorAdminId: user.id, headers: h, action: "event.delete", targetType: "Event", targetId: id });
  }

  revalidateAdmin();
}

export async function createTicketTypeAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("ticket-create");
  const parsed = ticketSchema.parse({
    eventId: formData.get("eventId"),
    name: formData.get("name"),
    description: optionalString(formData.get("description")),
    priceRupees: formData.get("priceRupees"),
    capacity: formData.get("capacity"),
    sold: formData.get("sold") ?? 0,
  });

  const safeCapacity = parsed.capacity > 0 ? Math.max(parsed.capacity, parsed.sold) : parsed.capacity;
  const ticket = await prisma.ticketType.create({
    data: {
      eventId: parsed.eventId,
      name: parsed.name,
      description: parsed.description,
      price: Math.round(parsed.priceRupees * 100),
      capacity: safeCapacity,
      sold: parsed.sold,
    },
  });

  await writeAudit({ actorAdminId: user.id, headers: h, action: "ticketType.create", targetType: "TicketType", targetId: ticket.id, detail: { eventId: parsed.eventId, priceRupees: parsed.priceRupees } });
  revalidateAdmin();
}

export async function updateTicketTypeAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("ticket-update");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const parsed = ticketSchema.parse({
    eventId: formData.get("eventId"),
    name: formData.get("name"),
    description: optionalString(formData.get("description")),
    priceRupees: formData.get("priceRupees"),
    capacity: formData.get("capacity"),
    sold: formData.get("sold"),
  });

  const safeCapacity = parsed.capacity > 0 ? Math.max(parsed.capacity, parsed.sold) : parsed.capacity;
  await prisma.ticketType.update({
    where: { id },
    data: {
      name: parsed.name,
      description: parsed.description,
      price: Math.round(parsed.priceRupees * 100),
      capacity: safeCapacity,
      sold: parsed.sold,
    },
  });

  await writeAudit({ actorAdminId: user.id, headers: h, action: "ticketType.update", targetType: "TicketType", targetId: id, detail: { eventId: parsed.eventId, priceRupees: parsed.priceRupees, capacity: safeCapacity, sold: parsed.sold } });
  revalidateAdmin();
}

export async function removeTicketTypeAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("ticket-remove");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const [bookingCount, ticket] = await Promise.all([
    prisma.ticketBooking.count({ where: { ticketTypeId: id } }),
    prisma.ticketType.findUnique({ where: { id } }),
  ]);
  if (!ticket) return;

  if (bookingCount > 0) {
    await prisma.ticketType.update({ where: { id }, data: { capacity: ticket.sold } });
    await writeAudit({ actorAdminId: user.id, headers: h, action: "ticketType.close", targetType: "TicketType", targetId: id, detail: { bookingCount } });
  } else {
    await prisma.ticketType.delete({ where: { id } });
    await writeAudit({ actorAdminId: user.id, headers: h, action: "ticketType.delete", targetType: "TicketType", targetId: id });
  }

  revalidateAdmin();
}

export async function createMediaAssetAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("media-create");
  const parsed = mediaSchema.parse({
    kind: formData.get("kind"),
    src: formData.get("src"),
    alt: formData.get("alt"),
    title: optionalString(formData.get("title")),
    label: optionalString(formData.get("label")),
    caption: optionalString(formData.get("caption")),
    poster: optionalString(formData.get("poster")),
    fit: formData.get("fit") || "cover",
    tags: optionalString(formData.get("tags")),
    isActive: boolFromForm(formData.get("isActive")),
  });

  const asset = await prisma.mediaAsset.create({
    data: {
      kind: parsed.kind,
      src: parsed.src,
      alt: parsed.alt,
      isActive: parsed.isActive,
      tags: buildMediaTags(
        {
          title: parsed.title,
          label: parsed.label,
          caption: parsed.caption,
          poster: parsed.poster,
          fit: parsed.fit,
        },
        parseTagInput(parsed.tags),
      ),
    },
  });

  await markGalleryMediaManaged();
  await writeAudit({ actorAdminId: user.id, headers: h, action: "media.create", targetType: "MediaAsset", targetId: asset.id, detail: { kind: parsed.kind, src: parsed.src } });
  revalidateAdmin();
}

export async function uploadMediaAssetAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("media-upload");
  const file = formData.get("file");

  if (!(file instanceof File) || file.size <= 0) return;
  const upload = await saveUploadedFile({
    file,
    allowedKinds: ["image", "video"],
    maxBytes: MAX_MEDIA_UPLOAD_BYTES,
    prefix: "dx",
  });

  const parsed = mediaSchema.parse({
    kind: upload.kind,
    src: upload.src,
    alt: formData.get("alt") || file.name,
    title: optionalString(formData.get("title")) ?? file.name.replace(/\.[^.]+$/, ""),
    label: optionalString(formData.get("label")),
    caption: optionalString(formData.get("caption")),
    poster: optionalString(formData.get("poster")),
    fit: formData.get("fit") || "cover",
    tags: optionalString(formData.get("tags")),
    isActive: boolFromForm(formData.get("isActive")),
  });

  const asset = await prisma.mediaAsset.create({
    data: {
      kind: parsed.kind,
      src: parsed.src,
      alt: parsed.alt,
      isActive: parsed.isActive,
      tags: buildMediaTags(
        {
          title: parsed.title,
          label: parsed.label,
          caption: parsed.caption,
          poster: parsed.poster,
          fit: parsed.fit,
        },
        parseTagInput(parsed.tags),
      ),
    },
  });

  await markGalleryMediaManaged();
  await writeAudit({ actorAdminId: user.id, headers: h, action: "media.upload", targetType: "MediaAsset", targetId: asset.id, detail: { kind: parsed.kind, src: parsed.src, size: upload.size, type: upload.type } });
  revalidateAdmin();
}

export async function updateMediaAssetAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("media-update");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const parsed = mediaSchema.parse({
    kind: formData.get("kind"),
    src: formData.get("src"),
    alt: formData.get("alt"),
    title: optionalString(formData.get("title")),
    label: optionalString(formData.get("label")),
    caption: optionalString(formData.get("caption")),
    poster: optionalString(formData.get("poster")),
    fit: formData.get("fit") || "cover",
    tags: optionalString(formData.get("tags")),
    isActive: boolFromForm(formData.get("isActive")),
  });

  await prisma.mediaAsset.update({
    where: { id },
    data: {
      kind: parsed.kind,
      src: parsed.src,
      alt: parsed.alt,
      isActive: parsed.isActive,
      tags: buildMediaTags(
        {
          title: parsed.title,
          label: parsed.label,
          caption: parsed.caption,
          poster: parsed.poster,
          fit: parsed.fit,
        },
        parseTagInput(parsed.tags),
      ),
    },
  });

  await markGalleryMediaManaged();
  await writeAudit({ actorAdminId: user.id, headers: h, action: "media.update", targetType: "MediaAsset", targetId: id, detail: { kind: parsed.kind, src: parsed.src } });
  revalidateAdmin();
}

export async function replaceMediaAssetFileAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("media-replace");
  const id = String(formData.get("id") ?? "");
  const file = formData.get("file");
  if (!id || !(file instanceof File) || file.size <= 0) return;

  const current = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!current) return;

  const upload = await saveUploadedFile({
    file,
    allowedKinds: ["image", "video"],
    maxBytes: MAX_MEDIA_UPLOAD_BYTES,
    prefix: "dx",
  });

  await prisma.mediaAsset.update({
    where: { id },
    data: {
      kind: upload.kind,
      src: upload.src,
      alt: current.alt || file.name,
    },
  });

  await markGalleryMediaManaged();
  await writeAudit({ actorAdminId: user.id, headers: h, action: "media.replace", targetType: "MediaAsset", targetId: id, detail: { oldSrc: current.src, src: upload.src, kind: upload.kind, size: upload.size, type: upload.type } });
  revalidateAdmin();
}

export async function removeMediaAssetAction(formData: FormData) {
  const { user, headers: h } = await authorizeAdminWrite("media-remove");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await prisma.mediaAsset.delete({ where: { id } });
  await markGalleryMediaManaged();
  await writeAudit({ actorAdminId: user.id, headers: h, action: "media.delete", targetType: "MediaAsset", targetId: id });
  revalidateAdmin();
}
