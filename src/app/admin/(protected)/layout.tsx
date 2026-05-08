import { requireAdmin } from "@/server/auth/requireAdmin";
import { AdminShell } from "@/components/admin/AdminShell";
import { cookies } from "next/headers";

export const dynamic = 'force-dynamic';


export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await cookies();
  const { user } = await requireAdmin();
  return <AdminShell email={user.email}>{children}</AdminShell>;

}

