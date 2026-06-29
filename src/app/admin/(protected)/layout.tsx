import { cookies } from "next/headers";

import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminProfileMap } from "@/server/adminMeta";
import { requireAdmin } from "@/server/auth/requireAdmin";
import { prisma } from "@/server/db";

export const dynamic = "force-dynamic";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await cookies();
  const { user } = await requireAdmin();
  const admins = await prisma.adminUser.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      email: true,
      username: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
    },
  });

  const profileMap = await getAdminProfileMap(admins.map((admin) => admin.id));
  const currentProfile = profileMap.get(user.id) ?? { name: null, avatarUrl: null };

  return (
    <AdminShell
      admin={{
        id: user.id,
        email: user.email,
        username: user.username,
        name: currentProfile.name,
        avatarUrl: currentProfile.avatarUrl,
        role: user.role,
        isActive: user.isActive,
        lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
      }}
      admins={admins.map((admin) => {
        const profile = profileMap.get(admin.id) ?? { name: null, avatarUrl: null };
        return {
          id: admin.id,
          email: admin.email,
          username: admin.username,
          name: profile.name,
          avatarUrl: profile.avatarUrl,
          role: admin.role,
          isActive: admin.isActive,
          lastLoginAt: admin.lastLoginAt?.toISOString() ?? null,
        };
      })}
    >
      {children}
    </AdminShell>
  );
}
