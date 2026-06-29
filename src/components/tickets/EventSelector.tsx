"use client";

import { motion } from "framer-motion";
import { Calendar, ChevronRight, Clock, MapPin } from "lucide-react";

import { DriftEvent } from "./ticketData";

export function EventSelector({
  events,
  onSelectEvent,
}: {
  events: DriftEvent[];
  onSelectEvent: (event: DriftEvent) => void;
}) {
  return (
    <div className="w-full max-w-5xl mx-auto py-12">
      <div className="mb-10 text-center sm:text-left">
        <h2 className="text-3xl font-mono font-bold tracking-normal text-[var(--fg-0)] mb-3 uppercase">
          SELECT <span className="text-[var(--accent)]">EVENT</span>
        </h2>
        <p className="text-[var(--fg-1)]">Choose an upcoming DriftX event to book your passes.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event, index) => (
          <motion.button
            key={event.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
            onClick={() => onSelectEvent(event)}
            data-cursor-text="SELECT"
            className="dx-hover-card group relative flex flex-col overflow-hidden rounded-[24px] border border-[var(--stroke)] bg-[var(--card)] p-6 text-left backdrop-blur-md transition-all duration-300"
          >
            <div className="absolute top-4 right-4 rounded-full border border-[rgba(var(--accent-rgb),0.30)] bg-[rgba(var(--accent-rgb),0.10)] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
              {event.status}
            </div>

            <h3 className="mt-4 mb-2 text-xl font-bold text-[var(--fg-0)] transition-colors group-hover:text-[var(--accent)]">
              {event.name}
            </h3>

            <div className="mb-4 flex flex-col gap-2 text-sm text-[var(--fg-1)]">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[var(--accent)]" />
                <span>
                  {event.venue}, {event.city}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[var(--accent)]" />
                <span>{new Date(event.date).toLocaleDateString("en-IN", { weekday: "short", month: "long", day: "numeric" })}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[var(--accent)]" />
                <span>{event.time}</span>
              </div>
            </div>

            <p className="mb-6 line-clamp-2 flex-grow text-sm text-[var(--fg-1)]">{event.description}</p>

            <div className="mt-auto flex items-center justify-between border-t border-[var(--stroke)] pt-4">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[var(--fg-1)]">Starting from</span>
                <div className="text-lg font-bold text-[var(--fg-0)]">Rs {event.startingPrice}</div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--glass)] text-[var(--fg-0)] transition-colors group-hover:bg-[var(--accent)] group-hover:text-white">
                <ChevronRight className="h-5 w-5" />
              </div>
            </div>
          </motion.button>
        ))}
      {events.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-[var(--stroke)] bg-[var(--card)] p-8 text-center text-[var(--fg-1)] sm:col-span-2 lg:col-span-3">
            No active events are live right now.
          </div>
        ) : null}
      </div>
    </div>
  );
}
