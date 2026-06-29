"use server";

import { hash, verify } from "@node-rs/argon2";
import { z } from "zod";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { prisma } from "@/server/db";
import { getAdminSession } from "@/server/auth/session";
import { reportServerError } from "@/server/log";
import { rateLimit } from "@/server/security/rateLimit";

const emailSchema = z.string().email().max(320);
const usernameSchema = z.string().regex(/^[a-z0-9][a-z0-9._-]{2,31}$/);

const loginSchema = z.object({
  identifier: z.string().trim().min(3).max(320),
  password: z.string().min(8).max(200),
});

type AdminLookup =
  | { kind: "email"; value: string; where: { email: string } }
  | { kind: "username"; value: string; where: { username: string } };

function normalizeUsername(value: string) {
  return value.trim().toLowerCase().replace(/^@+/, "");
}

function getAdminLookup(identifier: string): AdminLookup | null {
  const email = identifier.trim().toLowerCase();
  if (emailSchema.safeParse(email).success) {
    return { kind: "email", value: email, where: { email } };
  }

  const username = normalizeUsername(identifier);
  if (usernameSchema.safeParse(username).success) {
    return { kind: "username", value: username, where: { username } };
  }

  return null;
}

function getLoginDatabaseError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);

  if (!process.env.DATABASE_URL) {
    return "Admin database is not configured. Set DATABASE_URL in .env.";
  }

  if (/tenant\/user .* not found/i.test(message) || message.includes("ENOTFOUND")) {
    return "Admin database is not connected. Check DATABASE_URL in .env, then restart the dev server.";
  }

  return "Admin database is unavailable. Check the server logs and try again.";
}

async function findOrCreateDevAdmin(lookup: AdminLookup, password: string) {
  const existing = await prisma.adminUser.findUnique({ where: lookup.where });
  if (existing) return existing;

  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD;
  const rawEnvUsername = normalizeUsername(process.env.ADMIN_USERNAME ?? envEmail?.split("@")[0] ?? "");
  const envUsername = usernameSchema.safeParse(rawEnvUsername).success ? rawEnvUsername : "";
  const matchesDevIdentifier =
    (lookup.kind === "email" && lookup.value === envEmail) ||
    (lookup.kind === "username" && lookup.value === envUsername);

  if (
    process.env.NODE_ENV === "production" ||
    !envEmail ||
    !envPassword ||
    !matchesDevIdentifier ||
    password !== envPassword
  ) {
    return null;
  }

  const adminCount = await prisma.adminUser.count();
  if (adminCount > 0) return null;

  return prisma.adminUser.create({
    data: {
      email: envEmail,
      username: envUsername || null,
      passwordHash: await hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 }),
      role: "SUPERADMIN",
      isActive: true,
    },
  });
}

async function getClientIp() {
  const h = await headers();
  return h.get("x-vercel-forwarded-for") ?? h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export async function adminLoginAction(formData: FormData) {
  const parsed = loginSchema.safeParse({
    identifier: String(formData.get("identifier") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false as const, error: "Invalid credentials." };
  }

  const lookup = getAdminLookup(parsed.data.identifier);
  if (!lookup) return { ok: false as const, error: "Invalid credentials." };

  const ip = await getClientIp();
  const rl = await rateLimit({ key: `admin-login:${ip}:${lookup.kind}:${lookup.value}`, limit: 8, windowMs: 60_000 });
  if (!rl.ok) return { ok: false as const, error: "Too many attempts. Try again soon." };
  let user: Awaited<ReturnType<typeof findOrCreateDevAdmin>>;

  try {
    user = await findOrCreateDevAdmin(lookup, parsed.data.password);
  } catch (error) {
    reportServerError("Admin login database error", error);
    return { ok: false as const, error: getLoginDatabaseError(error) };
  }

  if (!user || !user.isActive) {
    return { ok: false as const, error: "Invalid credentials." };
  }

  const ok = await verify(user.passwordHash, parsed.data.password);
  if (!ok) return { ok: false as const, error: "Invalid credentials." };

  const session = await getAdminSession();
  session.adminId = user.id;
  session.role = user.role;
  await session.save();

  try {
    await prisma.adminUser.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });
  } catch (error) {
    reportServerError("Admin login session update failed", error);
    return { ok: false as const, error: getLoginDatabaseError(error) };
  }

  redirect("/admin");
}

export async function adminLogoutAction() {
  const session = await getAdminSession();
  session.destroy();
  redirect("/#hero");
}