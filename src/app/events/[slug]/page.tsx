import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { cookies } from "next/headers";
import { Calendar, ChevronRight, MapPin, Users } from "lucide-react";

import { prisma } from "@/server/db";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  await cookies();
  const resolvedParams = await params;
  const event = await prisma.event.findUnique({
    where: { slug: resolvedParams.slug, isActive: true },
  });

  if (!event) {
    notFound();
  }

  return (
    <div className="min-h-screen pt-24 pb-12 dx-bg">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-8 flex items-center gap-2 text-sm text-[var(--fg-1)]">
          <Link href="/events" className="transition-colors hover:text-white">Events</Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-white">{event.title}</span>
        </div>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          <main className="min-w-0 space-y-8">
            <div className="overflow-hidden rounded-2xl border border-[var(--stroke)] bg-[var(--card)]">
              {event.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={event.coverImage} alt={event.title} className="max-h-[440px] w-full object-cover" />
              ) : (
                <div className="flex h-72 w-full items-center justify-center bg-gradient-to-br from-[#1a0000] to-[#0d0d0f]">
                  <span className="text-center text-4xl font-bold tracking-widest text-white/25">DRIFTX KARTING</span>
                </div>
              )}
            </div>

            <section>
              <h1 className="mb-6 text-4xl font-bold leading-tight md:text-5xl">{event.title}</h1>
              <div className="mb-8 flex flex-wrap gap-6 text-[var(--fg-1)]">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-[var(--accent)]" />
                  <span className="text-lg">
                    {new Date(event.date).toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-[var(--accent)]" />
                  <span className="text-lg">{event.location}</span>
                </div>
              </div>

              <div className="max-w-none text-[var(--fg-1)]">
                <h2 className="mb-4 text-2xl font-semibold text-white">About this event</h2>
                <p className="whitespace-pre-line text-lg leading-relaxed">
                  {event.description || "Join us for a premium go-karting race experience with timed heats, clean safety flow, and podium moments."}
                </p>
              </div>
            </section>
          </main>

          <aside className="space-y-6">
            <div className="sticky top-24 rounded-2xl border border-[var(--stroke)] bg-[var(--card)] p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1a0000]">
                  <Users className="h-6 w-6 text-[var(--accent)]" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Organized by DriftX</h2>
                  <p className="mt-2 text-sm leading-6 text-[var(--fg-1)]">
                    Booking happens from the main Events page: visitors select the event, enter their details, and complete payment there.
                  </p>
                </div>
              </div>
              <Link
                href="/events"
                className="mt-6 block rounded-xl bg-[var(--accent)] px-5 py-4 text-center font-bold text-white shadow-[0_0_20px_rgba(var(--accent-rgb),0.3)] transition-colors hover:bg-[var(--accent-strong)]"
              >
                Open Booking Page
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}