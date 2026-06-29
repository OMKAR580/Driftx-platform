"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  Camera,
  KeyRound,
  LockKeyhole,
  Mail,
  Save,
  ShieldPlus,
  Trash2,
  UserCircle,
  X,
} from "lucide-react";

import {
  createSecondaryAdminAction,
  deleteAdminAccountAction,
  updateAdminPasswordAction,
  updateAdminProfileAction,
} from "@/server/actions/admin";
import { cn } from "@/lib/cn";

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

const fieldClass =
  "h-10 w-full rounded-xl border border-white/10 bg-black/35 px-3 text-sm text-white outline-none transition placeholder:text-white/28 focus:border-[rgba(var(--accent-rgb),0.56)] focus:bg-black/50";
const labelClass = "text-[10px] font-bold uppercase tracking-[0.16em] text-white/44";
const actionButtonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[rgba(var(--accent-rgb),0.34)] bg-[rgba(var(--accent-rgb),0.13)] px-4 text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[rgba(var(--accent-rgb),0.22)]";

function initialsFor(admin: AdminSummary) {
  const source = admin.name || admin.username || admin.email;
  return (
    source
      .split(/[\s@._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "A"
  );
}

function AdminAvatar({ admin, size = "md" }: { admin: AdminSummary; size?: "sm" | "md" }) {
  const dimensions = size === "sm" ? "h-9 w-9" : "h-11 w-11";

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-[rgba(var(--accent-rgb),0.36)] bg-[rgba(var(--accent-rgb),0.12)] font-mono text-sm text-white shadow-[0_0_28px_rgba(var(--accent-rgb),0.16)]",
        dimensions,
      )}
    >
      {admin.avatarUrl ? (
        <Image src={admin.avatarUrl} alt="Admin profile" fill sizes={size === "sm" ? "36px" : "44px"} className="object-cover" />
      ) : (
        initialsFor(admin)
      )}
    </span>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="space-y-2">
      <div className={labelClass}>{label}</div>
      {children}
    </label>
  );
}

export function AdminProfileMenu({
  admin,
  admins,
}: {
  admin: AdminSummary;
  admins: AdminSummary[];
}) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const displayName = admin.name || admin.username || "Admin";
  const canManageAdmins = admin.role === "SUPERADMIN";

  const sortedAdmins = useMemo(
    () => [...admins].sort((a, b) => Number(b.role === "SUPERADMIN") - Number(a.role === "SUPERADMIN") || (a.username ?? a.email).localeCompare(b.username ?? b.email)),
    [admins],
  );


  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!open || panelRef.current?.contains(event.target as Node)) return;
      const target = event.target as HTMLElement;
      if (target.closest("[data-admin-profile-trigger='true']")) return;
      setOpen(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const profilePanel = open ? (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Admin profile settings"
      className="fixed right-3 top-3 z-[100] flex h-[calc(100dvh-1.5rem)] max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-[24px] border border-white/12 bg-[#07100e] p-4 shadow-[0_24px_110px_rgba(0,0,0,0.72)] backdrop-blur-xl sm:right-6 sm:w-[min(94vw,620px)]"
      onWheel={(event) => event.stopPropagation()}
    >
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <AdminAvatar admin={admin} />
          <div className="min-w-0">
            <div className="truncate font-mono text-lg text-white">{displayName}</div>
            <div className="mt-1 inline-flex rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/50">
              {admin.role}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/60 transition hover:text-white"
          aria-label="Close profile menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
        <div className="grid gap-4 pb-4">
          <section className="rounded-[20px] border border-white/10 bg-white/[0.035] p-4">
            <div className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-white">
              <UserCircle className="h-4 w-4 text-[var(--accent)]" /> Profile
            </div>
            <form action={updateAdminProfileAction} className="grid gap-3 sm:grid-cols-2">
              <Field label="Display name">
                <input name="name" defaultValue={admin.name ?? ""} className={fieldClass} placeholder="Race Control" />
              </Field>
              <Field label="Email">
                <input name="email" type="email" required defaultValue={admin.email} className={fieldClass} />
              </Field>
              <Field label="Username">
                <input name="username" type="text" defaultValue={admin.username ?? ""} className={fieldClass} placeholder="race-control" />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Profile photo">
                  <div className="grid gap-3 rounded-[18px] border border-white/10 bg-black/20 p-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
                    <AdminAvatar admin={admin} />
                    <div className="min-w-0 space-y-3">
                      <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-black/35 px-3 text-sm text-white/72 transition hover:border-[rgba(var(--accent-rgb),0.34)] hover:bg-black/45">
                        <Camera className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                        <span className="truncate">Upload profile photo</span>
                        <input name="avatarFile" type="file" accept="image/*" className="sr-only" />
                      </label>
                      {admin.avatarUrl ? (
                        <label className="flex items-center gap-2 text-xs font-semibold text-white/52">
                          <input name="removeAvatar" type="checkbox" className="h-4 w-4 accent-[var(--accent)]" />
                          Remove current photo
                        </label>
                      ) : null}
                    </div>
                  </div>
                </Field>
              </div>
              <div className="sm:col-span-2">
                <button type="submit" className={actionButtonClass}>
                  <Save className="h-4 w-4" /> Save Profile
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-[20px] border border-white/10 bg-white/[0.035] p-4">
            <div className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-white">
              <LockKeyhole className="h-4 w-4 text-[var(--accent)]" /> Security
            </div>
            <form action={updateAdminPasswordAction} className="grid gap-3 sm:grid-cols-2">
              <Field label="Current password">
                <input name="currentPassword" type="password" required className={fieldClass} autoComplete="current-password" />
              </Field>
              <Field label="New password">
                <input name="newPassword" type="password" required minLength={8} className={fieldClass} autoComplete="new-password" />
              </Field>
              <div className="sm:col-span-2">
                <button type="submit" className={actionButtonClass}>
                  <KeyRound className="h-4 w-4" /> Update Password
                </button>
              </div>
            </form>
          </section>

          {canManageAdmins ? (
            <section className="rounded-[20px] border border-white/10 bg-white/[0.035] p-4">
              <div className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-white">
                <ShieldPlus className="h-4 w-4 text-[var(--accent)]" /> Admin Accounts
              </div>
              <form action={createSecondaryAdminAction} className="grid gap-3 sm:grid-cols-2 sm:items-end">
                <Field label="Name">
                  <input name="name" className={fieldClass} placeholder="Secondary admin" />
                </Field>
                <Field label="Email">
                  <input name="email" type="email" required className={fieldClass} placeholder="admin@driftx.in" />
                </Field>
                <Field label="Username">
                  <input name="username" type="text" className={fieldClass} placeholder="race-control" />
                </Field>
                <Field label="Password">
                  <input name="password" type="password" required minLength={8} className={fieldClass} placeholder="8+ characters" />
                </Field>
                <div className="sm:col-span-2">
                  <button type="submit" className={actionButtonClass}>
                    <ShieldPlus className="h-4 w-4" /> Add Secondary Admin
                  </button>
                </div>
              </form>

              <div className="mt-4 divide-y divide-white/10 rounded-[16px] border border-white/10 bg-black/20">
                {sortedAdmins.map((item) => {
                  const isSelf = item.id === admin.id;
                  return (
                    <div key={item.id} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-3">
                        <AdminAvatar admin={item} size="sm" />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-white">{item.name || item.username || item.email}</div>
                          <div className="mt-0.5 flex flex-wrap gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-white/38">
                            <span>{item.role}</span>
                            {item.username ? <span>@{item.username}</span> : null}
                            <span>{item.isActive ? "Active" : "Inactive"}</span>
                          </div>
                        </div>
                      </div>
                      <form action={deleteAdminAccountAction}>
                        <input type="hidden" name="id" value={item.id} />
                        <button
                          type="submit"
                          disabled={isSelf}
                          className="inline-flex h-9 items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-3 text-xs font-bold uppercase tracking-[0.12em] text-red-100 transition hover:bg-red-500/18 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </form>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : (
            <section className="rounded-[20px] border border-white/10 bg-white/[0.035] p-4 text-sm leading-6 text-white/56">
              <div className="mb-2 flex items-center gap-2 font-bold text-white">
                <Mail className="h-4 w-4 text-[var(--accent)]" /> Admin access
              </div>
              Secondary admin accounts can update their own profile and password. Super admin access is required to add or remove admins.
            </section>
          )}
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        type="button"
        data-admin-profile-trigger="true"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.045] p-0.5 transition hover:border-[rgba(var(--accent-rgb),0.42)] hover:bg-white/[0.075]"
        aria-label="Open admin profile"
        aria-expanded={open}
      >
        <AdminAvatar admin={admin} />
      </button>

      {profilePanel && typeof document !== "undefined" ? createPortal(profilePanel, document.body) : null}
    </>
  );
}

