import Link from "next/link";
import { CalendarDays, ExternalLink, Eye, EyeOff, MapPin, Plus, Save, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

import {
  createEventAction,
  removeEventAction,
  updateEventAction,
} from "@/server/actions/admin";
import { requireAdmin } from "@/server/auth/requireAdmin";
import { prisma } from "@/server/db";

export const dynamic = "force-dynamic";

const inputClass =
  "h-11 w-full rounded-xl border border-white/10 bg-black/35 px-3 text-sm text-white outline-none transition placeholder:text-white/28 focus:border-[rgba(var(--accent-rgb),0.55)] focus:bg-black/50";
const textareaClass =
  "min-h-24 w-full rounded-xl border border-white/10 bg-black/35 px-3 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-white/28 focus:border-[rgba(var(--accent-rgb),0.55)] focus:bg-black/50";
const labelClass = "text-[10px] font-bold uppercase tracking-[0.16em] text-white/48";
const panelClass = "rounded-[20px] border border-white/10 bg-white/[0.035] p-4";

function toDatetimeLocal(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return [
    date.getFullYear(),
    "-",
    pad(date.getMonth() + 1),
    "-",
    pad(date.getDate()),
    "T",
    pad(date.getHours()),
    ":",
    pad(date.getMinutes()),
  ].join("");
}

function formatEventDate(date: Date) {
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="space-y-2">
      <div className={labelClass}>{label}</div>
      {children}
    </label>
  );
}

function IconButton({
  children,
  danger = false,
}: {
  children: ReactNode;
  danger?: boolean;
}) {
  return (
    <button
      type="submit"
      className={
        danger
          ? "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-red-400/25 bg-red-500/10 px-4 text-xs font-bold uppercase tracking-[0.12em] text-red-100 transition hover:bg-red-500/18"
          : "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[rgba(var(--accent-rgb),0.35)] bg-[rgba(var(--accent-rgb),0.13)] px-4 text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[rgba(var(--accent-rgb),0.22)]"
      }
    >
      {children}
    </button>
  );
}

export default async function AdminEventsPage() {
  await requireAdmin();

  const now = new Date();
  const events = await prisma.event.findMany({
    orderBy: { date: "asc" },
    include: {
      _count: {
        select: { registrations: true },
      },
    },
  });

  const liveEvents = events.filter((event) => event.isActive).length;
  const upcomingEvents = events.filter((event) => event.date >= now).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-mono text-2xl tracking-normal text-white">Events Control</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/65">
            Add events, update every public card detail, control visibility, and preview the website page without leaving the admin panel.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:min-w-[360px]">
          <div className={panelClass}>
            <div className={labelClass}>Live Events</div>
            <div className="mt-2 font-mono text-2xl text-white">{liveEvents}</div>
          </div>
          <div className={panelClass}>
            <div className={labelClass}>Upcoming</div>
            <div className="mt-2 font-mono text-2xl text-white">{upcomingEvents}</div>
          </div>
        </div>
      </div>

      <form action={createEventAction} className="rounded-[22px] border border-[rgba(var(--accent-rgb),0.22)] bg-[rgba(var(--accent-rgb),0.05)] p-5">
        <div className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-white">
          <Plus className="h-4 w-4 text-[var(--accent)]" /> Add New Event
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Field label="Event title">
            <input name="title" required className={inputClass} placeholder="DriftX Campus Grand Prix" />
          </Field>
          <Field label="Slug">
            <input name="slug" className={inputClass} placeholder="driftx-campus-grand-prix" />
          </Field>
          <Field label="Location">
            <input name="location" required className={inputClass} placeholder="BKC Karting Arena, Mumbai" />
          </Field>
          <Field label="Date & time">
            <input name="dateTime" type="datetime-local" required className={inputClass} />
          </Field>
          <Field label="Cover image path">
            <input name="coverImage" className={inputClass} placeholder="/media/gallery/covers/cover1.jpg" />
          </Field>
          <label className="flex h-full min-h-11 items-center gap-3 rounded-xl border border-white/10 bg-black/25 px-3 text-sm text-white/70">
            <input name="isActive" type="checkbox" defaultChecked className="h-4 w-4 accent-[var(--accent)]" />
            Show on website
          </label>
          <div className="md:col-span-2">
            <Field label="Public description">
              <textarea name="description" className={textareaClass} placeholder="Short card copy for the public event selector." />
            </Field>
          </div>
        </div>
        <div className="mt-4">
          <IconButton>
            <Plus className="h-4 w-4" /> Create Event
          </IconButton>
        </div>
      </form>

      <div className="space-y-5">
        {events.map((event) => (
          <section key={event.id} className="overflow-hidden rounded-[24px] border border-white/10 bg-black/28">
            <div className="border-b border-white/10 bg-white/[0.035] p-5">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-black/35 px-3 py-1 text-xs text-white/70">
                      {event.isActive ? <Eye className="h-3.5 w-3.5 text-[var(--accent)]" /> : <EyeOff className="h-3.5 w-3.5 text-white/45" />}
                      {event.isActive ? "Live" : "Hidden"}
                    </span>
                    <span className="rounded-full border border-white/12 bg-black/35 px-3 py-1 font-mono text-xs text-white/45">{event.slug}</span>
                  </div>
                  <h2 className="mt-3 font-mono text-xl text-white">{event.title}</h2>
                  <div className="mt-2 flex flex-wrap gap-4 text-sm text-white/58">
                    <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-[var(--accent)]" />{formatEventDate(event.date)}</span>
                    <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-[var(--accent)]" />{event.location}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:min-w-[360px]">
                  <div className={panelClass}>
                    <div className={labelClass}>Visibility</div>
                    <div className="mt-2 font-mono text-xl text-white">{event.isActive ? "Live" : "Hidden"}</div>
                  </div>
                  <div className={panelClass}>
                    <div className={labelClass}>Registrations</div>
                    <div className="mt-2 font-mono text-xl text-white">{event._count.registrations}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-5 p-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]">
              <form action={updateEventAction} className="space-y-4">
                <input type="hidden" name="id" value={event.id} />
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Event title">
                    <input name="title" required defaultValue={event.title} className={inputClass} />
                  </Field>
                  <Field label="Slug">
                    <input name="slug" required defaultValue={event.slug} className={inputClass} />
                  </Field>
                  <Field label="Location">
                    <input name="location" required defaultValue={event.location} className={inputClass} />
                  </Field>
                  <Field label="Date & time">
                    <input name="dateTime" type="datetime-local" required defaultValue={toDatetimeLocal(event.date)} className={inputClass} />
                  </Field>
                  <Field label="Cover image path">
                    <input name="coverImage" defaultValue={event.coverImage ?? ""} className={inputClass} />
                  </Field>
                  <label className="flex h-full min-h-11 items-center gap-3 rounded-xl border border-white/10 bg-black/25 px-3 text-sm text-white/70">
                    <input name="isActive" type="checkbox" defaultChecked={event.isActive} className="h-4 w-4 accent-[var(--accent)]" />
                    Show on website
                  </label>
                  <div className="md:col-span-2">
                    <Field label="Public description">
                      <textarea name="description" defaultValue={event.description ?? ""} className={textareaClass} />
                    </Field>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <IconButton>
                    <Save className="h-4 w-4" /> Save Event
                  </IconButton>
                  <Link
                    href={`/events/${event.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.045] px-4 text-xs font-bold uppercase tracking-[0.12em] text-white/72 transition hover:border-[rgba(var(--accent-rgb),0.35)] hover:bg-white/[0.075] hover:text-white"
                  >
                    <ExternalLink className="h-4 w-4" /> Preview
                  </Link>
                </div>
              </form>

              <aside className="space-y-4">
                <div className="rounded-[20px] border border-white/10 bg-white/[0.035] p-4">
                  <div className="text-sm font-bold uppercase tracking-[0.14em] text-white">Website Preview</div>
                  <p className="mt-3 text-sm leading-6 text-white/56">
                    Opens the public event page in a new tab so changes can be checked without signing out.
                  </p>
                  <Link
                    href={`/events/${event.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[rgba(var(--accent-rgb),0.35)] bg-[rgba(var(--accent-rgb),0.13)] px-4 text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[rgba(var(--accent-rgb),0.22)]"
                  >
                    <ExternalLink className="h-4 w-4" /> Open Preview
                  </Link>
                </div>

                <form action={removeEventAction} className="rounded-[20px] border border-red-400/15 bg-red-500/[0.055] p-4">
                  <input type="hidden" name="id" value={event.id} />
                  <div className="mb-3 text-sm font-bold uppercase tracking-[0.14em] text-red-100">Danger Zone</div>
                  <IconButton danger>
                    <Trash2 className="h-4 w-4" /> Remove Event
                  </IconButton>
                </form>
              </aside>
            </div>
          </section>
        ))}

        {events.length === 0 ? (
          <div className="rounded-[22px] border border-dashed border-white/12 p-8 text-center text-white/52">
            No events yet. Create the first card above.
          </div>
        ) : null}
      </div>
    </div>
  );
}
