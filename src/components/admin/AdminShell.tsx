"use client";

import Link from "next/link";
import type { WheelEvent } from "react";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  ClipboardList,
  CreditCard,
  Inbox,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  TicketCheck,
  UserPlus,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/cn";
import { adminLogoutAction } from "@/server/actions/auth";
import { AdminProfileMenu } from "@/components/admin/AdminProfileMenu";

const nav: { href: string; label: string; eyebrow: string; icon: LucideIcon }[] = [
  { href: "/admin", label: "Overview", eyebrow: "Live room", icon: LayoutDashboard },
  { href: "/admin/events", label: "Events", eyebrow: "Calendar", icon: CalendarDays },
  { href: "/admin/tickets", label: "Tickets", eyebrow: "Bookings", icon: TicketCheck },
  { href: "/admin/drivers", label: "Drivers", eyebrow: "Roster", icon: UsersRound },
  { href: "/admin/media", label: "Media", eyebrow: "Gallery", icon: ImageIcon },
  { href: "/admin/payments", label: "Payments", eyebrow: "Razorpay", icon: CreditCard },
  { href: "/admin/inquiries", label: "Inquiries", eyebrow: "Inbox", icon: Inbox },
  { href: "/admin/registrations", label: "Registrations", eyebrow: "Signups", icon: UserPlus },
  { href: "/admin/bookings", label: "Event Leads", eyebrow: "Pipeline", icon: ClipboardList },
];

type AdminSummary = {
  id: string;
  email: string;
  username: string | null;
  name: string | null;
  avatarUrl: string | null;
  role: "SUPERADMIN" | "ADMIN";
  isActive: boolean;
  lastLoginAt: string | null;
};

function getActiveItem(pathname: string) {
  return (
    nav.find((item) =>
      item.href === "/admin" ? pathname === item.href : pathname.startsWith(item.href),
    ) ?? nav[0]
  );
}

function isolateScrollableWheel(event: WheelEvent<HTMLElement>) {
  const target = event.currentTarget;
  const canScroll = target.scrollHeight > target.clientHeight;
  if (!canScroll) return;

  const atTop = target.scrollTop <= 0;
  const atBottom = target.scrollTop + target.clientHeight >= target.scrollHeight - 1;
  if ((event.deltaY < 0 && atTop) || (event.deltaY > 0 && atBottom)) return;

  event.stopPropagation();
}

export function AdminShell({
  children,
  admin,
  admins,
}: {
  children: React.ReactNode;
  admin: AdminSummary;
  admins: AdminSummary[];
}) {
  const pathname = usePathname();
  const activeItem = getActiveItem(pathname);
  const ActiveIcon = activeItem.icon;

  return (
    <div data-admin-shell="true" className="min-h-screen bg-[#050706] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(180deg,rgba(20,184,166,0.08),transparent_28%),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(180deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:auto,72px_72px,72px_72px]" />
      <div className="pointer-events-none fixed inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(var(--accent-rgb),0.72)] to-transparent" />

      <div className="relative mx-auto flex w-full max-w-[1500px] gap-5 px-3 py-3 sm:px-5 lg:px-6">
        <aside data-native-scroll="true" className="sticky top-3 hidden h-[calc(100dvh-1.5rem)] max-h-[calc(100dvh-1.5rem)] w-[280px] shrink-0 flex-col overflow-hidden rounded-[24px] border border-white/10 bg-[#07100e]/92 shadow-[0_24px_90px_rgba(0,0,0,0.56)] backdrop-blur-xl lg:flex">
          <div className="shrink-0 border-b border-white/10 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(var(--accent-rgb),0.36)] bg-[rgba(var(--accent-rgb),0.12)] text-[var(--accent)]">
                <LayoutDashboard className="h-5 w-5" />
              </div>
              <div>
                <div className="font-mono text-lg leading-none text-white">DriftX</div>
                <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                  Admin Panel
                </div>
              </div>
            </div>
          </div>

          <nav data-native-scroll="true" onWheel={isolateScrollableWheel} className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain p-3 pb-6 pr-2">
            {nav.map((item) => {
              const Icon = item.icon;
              const active = item.href === "/admin" ? pathname === item.href : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group flex items-center gap-3 rounded-[16px] border px-3 py-3 transition",
                    active
                      ? "border-[rgba(var(--accent-rgb),0.42)] bg-[rgba(var(--accent-rgb),0.13)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                      : "border-transparent text-white/62 hover:border-white/10 hover:bg-white/[0.045] hover:text-white",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-[14px] border transition",
                      active
                        ? "border-[rgba(var(--accent-rgb),0.38)] bg-black/28 text-[var(--accent)]"
                        : "border-white/8 bg-white/[0.035] text-white/48 group-hover:text-white/82",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold leading-5">{item.label}</span>
                    <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-white/36">
                      {item.eyebrow}
                    </span>
                  </span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-3 z-40 mb-4 rounded-[22px] border border-white/10 bg-[#07100e]/86 shadow-[0_18px_70px_rgba(0,0,0,0.42)] backdrop-blur-xl">
            <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[rgba(var(--accent-rgb),0.32)] bg-[rgba(var(--accent-rgb),0.10)] text-[var(--accent)] lg:hidden">
                  <ActiveIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--accent)]">
                    {activeItem.eyebrow}
                  </div>
                  <h1 className="mt-1 truncate font-mono text-xl leading-tight text-white sm:text-2xl">
                    {activeItem.label}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:justify-end">
                <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3 py-2 text-xs font-semibold text-white/62 sm:flex">
                  <span className="h-2 w-2 rounded-full bg-[var(--accent)] shadow-[0_0_16px_rgba(var(--accent-rgb),0.72)]" />
                  Live Ops
                </div>
                <form action={adminLogoutAction}>
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.045] px-4 text-sm font-semibold text-white/72 transition hover:border-white/18 hover:bg-white/[0.075] hover:text-white"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="hidden sm:inline">Sign out</span>
                  </button>
                </form>
                <AdminProfileMenu admin={admin} admins={admins} />
              </div>
            </div>

            <nav data-native-scroll="true" className="flex gap-2 overflow-x-auto overscroll-x-contain border-t border-white/10 px-4 py-3 lg:hidden">
              {nav.map((item) => {
                const Icon = item.icon;
                const active = item.href === "/admin" ? pathname === item.href : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-3 text-sm font-semibold transition",
                      active
                        ? "border-[rgba(var(--accent-rgb),0.44)] bg-[rgba(var(--accent-rgb),0.14)] text-white"
                        : "border-white/10 bg-white/[0.035] text-white/62 hover:text-white",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </header>

          <div className="pb-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
