"use server";

import { verify } from "@node-rs/argon2";
import { z } from "zod";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { prisma } from "@/server/db";
import { getAdminSession } from "@/server/auth/session";
import { rateLimit } from "@/server/security/rateLimit";

const loginSchema = z.object({
  email: z.string().email().max(320),
  password: z.string().min(8).max(200),
});

async function getClientIp() {
  const h = await headers();
  const xf = h.get("x-forwarded-for");
  return xf?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? "unknown";
}

export async function adminLoginAction(formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false as const, error: "Invalid credentials." };
  }

  const ip = await getClientIp();
  const rl = rateLimit({ key: `admin-login:${ip}`, limit: 8, windowMs: 60_000 });
  if (!rl.ok) return { ok: false as const, error: "Too many attempts. Try again soon." };

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.adminUser.findUnique({ where: { email } });
  if (!user || !user.isActive) {
    return { ok: false as const, error: "Invalid credentials." };
  }

  const ok = await verify(user.passwordHash, parsed.data.password);
  if (!ok) return { ok: false as const, error: "Invalid credentials." };

  const session = await getAdminSession();
  session.adminId = user.id;
  session.role = user.role;
  await session.save();

  await prisma.adminUser.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  redirect("/admin");
}

export async function adminLogoutAction() {
  const session = await getAdminSession();
  session.destroy();
  redirect("/admin/login");
}

