"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { adminLogoutAction } from "@/server/actions/auth";

const nav = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/inquiries", label: "Inquiries" },
  { href: "/admin/registrations", label: "Registrations" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/payments", label: "Payments" },
];

export function AdminShell({
  children,
  email,
}: {
  children: React.ReactNode;
  email: string;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-[calc(100vh-0px)] px-4 py-6 sm:px-6">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
        <div className="rounded-[22px] border border-white/10 bg-white/[0.04] px-5 py-4 backdrop-blur">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-semibold tracking-[0.22em] text-white/55">
                DRIFTX ADMIN
              </div>
              <div className="mt-1 text-sm text-white/70">{email}</div>
            </div>
            <form action={adminLogoutAction}>
              <Button variant="ghost" size="sm" type="submit">
                Logout
              </Button>
            </form>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {nav.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm transition",
                    active
                      ? "border-white/20 bg-white/10 text-white"
                      : "border-white/10 bg-transparent text-white/70 hover:border-white/18 hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="rounded-[22px] border border-white/10 bg-black/30 p-5 shadow-[0_18px_65px_rgba(0,0,0,0.55)]">
          {children}
        </div>
      </div>
    </div>
  );
}

