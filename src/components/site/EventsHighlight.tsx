"use client";

import { Reveal } from "@/components/motion/Reveal";
import { ArrowRight, MapPin, Calendar } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const pastEvents = [
  {
    id: "1",
    title: "DriftX @ TechFest '23",
    location: "IIT Bombay",
    date: "Dec 2023",
    status: "Completed",
    image: "/api/placeholder/600/400"
  },
  {
    id: "2",
    title: "DriftX Monsoon Edition",
    location: "Pune City Center",
    date: "Aug 2023",
    status: "Completed",
    image: "/api/placeholder/600/400"
  }
];

export function EventsHighlight() {
  return (
    <section className="py-24 relative overflow-hidden bg-[#050505] border-t border-[var(--stroke)]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <Reveal>
            <div className="text-xs font-semibold tracking-[0.22em] text-[#e60000] mb-3">ACTION ON THE TARMAC</div>
            <h2 className="text-4xl font-mono text-white">Featured Events</h2>
          </Reveal>
          <Reveal delay={0.2} variant="right">
            <Link 
              href="/events"
              className="inline-flex items-center gap-2 text-white hover:text-[#e60000] font-bold transition-colors group"
            >
              View All Events
              <ArrowRight className="w-5 h-5 transform group-hover:translate-x-2 transition-transform" />
            </Link>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {pastEvents.map((event, idx) => (
            <Reveal key={event.id} delay={idx * 0.1} variant="up">
              <div className="group dx-hover-card relative overflow-hidden rounded-2xl border border-[var(--stroke)] bg-[#0a0a0a]">
                <div className="relative h-64 w-full overflow-hidden bg-[#1a1a1a]">
                   {/* In a real app, use next/image with actual src */}
                   <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1547038577-9ca00bde5b1d?auto=format&fit=crop&q=80&w=1000')] bg-cover bg-center opacity-60 group-hover:scale-105 transition-transform duration-700" />
                   <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
                   <div className="absolute top-4 right-4 px-3 py-1 rounded bg-[rgba(255,255,255,0.1)] backdrop-blur text-xs font-bold text-white uppercase tracking-wider">
                     {event.status}
                   </div>
                </div>
                <div className="p-6">
                  <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-[#e60000] transition-colors">{event.title}</h3>
                  <div className="flex items-center gap-6 text-sm text-[var(--fg-1)]">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#e60000]" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#e60000]" />
                      <span>{event.date}</span>
                    </div>
                  </div>
                </div>
                {/* Glow Edge on Hover */}
                <div className="absolute inset-x-0 bottom-0 h-1 bg-[#e60000] transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500" />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
