import { redirect } from "next/navigation";

import { prisma } from "@/server/db";
import { getAdminSession } from "@/server/auth/session";

export async function requireAdminApi() {
  const session = await getAdminSession();
  if (!session.adminId) return null;

  const user = await prisma.adminUser.findUnique({ where: { id: session.adminId } });
  if (!user || !user.isActive) return null;

  return { session, user };
}

export async function requireAdmin() {
  const auth = await requireAdminApi();
  if (!auth) redirect("/admin/login");
  return auth;
}

