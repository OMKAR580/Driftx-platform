import { redirect } from "next/navigation";

import { prisma } from "@/server/db";
import { getAdminSession } from "@/server/auth/session";

export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session.adminId) redirect("/admin/login");

  const user = await prisma.adminUser.findUnique({ where: { id: session.adminId } });
  if (!user || !user.isActive) redirect("/admin/login");

  return { session, user };
}

