"use client";

import { Reveal } from "@/components/motion/Reveal";
import { ArrowRight, MapPin, Calendar } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const pastEvents = [
  {
    id: "1",
    title: "Campus Karting Night",
    location: "College Race Village",
    date: "Pilot Format",
    status: "Showcase",
    image: "/media/hero/driftx-team-win.webp"
  },
  {
    id: "2",
    title: "Organization Grand Prix",
    location: "Private Karting Circuit",
    date: "Team Format",
    status: "Showcase",
    image: "/media/gallery/covers/cover2.jpg"
  }
];

export function EventsHighlight() {
  return (
    <section className="py-24 relative overflow-hidden bg-[#050505] border-t border-[var(--stroke)]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <Reveal>
            <div className="text-xs font-semibold tracking-[0.22em] text-[var(--accent)] mb-3">ACTION ON TRACK</div>
            <h2 className="text-4xl font-mono text-white">Featured Events</h2>
          </Reveal>
          <Reveal delay={0.2} variant="right">
            <Link 
              href="/events"
              className="inline-flex items-center gap-2 text-white hover:text-[var(--accent)] font-bold transition-colors group"
            >
              View All Events
              <ArrowRight className="w-5 h-5 transform group-hover:translate-x-2 transition-transform" />
            </Link>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {pastEvents.map((event, idx) => (
            <Reveal key={event.id} delay={idx * 0.1} variant="up">
              <div className="group dx-hover-card relative overflow-hidden rounded-2xl border border-[var(--stroke)] bg-[#0d0d0f]">
                <div className="relative h-64 w-full overflow-hidden bg-[#1a1a1a]">
                   <Image src={event.image} alt={event.title} fill className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" sizes="(max-width: 768px) 100vw, 50vw" />
                   <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d0f] to-transparent" />
                   <div className="absolute top-4 right-4 px-3 py-1 rounded bg-[rgba(255,255,255,0.1)] backdrop-blur text-xs font-bold text-white uppercase tracking-wider">
                     {event.status}
                   </div>
                </div>
                <div className="p-6">
                  <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-[var(--accent)] transition-colors">{event.title}</h3>
                  <div className="flex items-center gap-6 text-sm text-[var(--fg-1)]">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[var(--accent)]" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[var(--accent)]" />
                      <span>{event.date}</span>
                    </div>
                  </div>
                </div>
                {/* Glow Edge on Hover */}
                <div className="absolute inset-x-0 bottom-0 h-1 bg-[var(--accent)] transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500" />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
