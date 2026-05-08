import React from 'react';
import Link from 'next/link';
import { prisma } from '@/server/db';
import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import { cookies } from 'next/headers';


export const dynamic = 'force-dynamic';

export default async function EventsPage() {
  await cookies();
  const events = await prisma.event.findMany({

    where: { isActive: true },
    orderBy: { date: 'asc' },
    include: { ticketTypes: true },
  });

  return (
    <div className="min-h-screen pt-24 pb-12 dx-bg">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-12">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 dx-glow-text tracking-tight">
            UPCOMING <span className="text-[#e60000]">EVENTS</span>
          </h1>
          <p className="text-xl text-[var(--fg-1)] max-w-2xl">
            Join the ultimate motorsport experience. High-speed action, premium cars, and pure adrenaline.
          </p>
        </div>

        {events.length === 0 ? (
          <div className="dx-hover-card rounded-2xl p-12 text-center border border-[var(--stroke)] bg-[var(--card)]">
            <h3 className="text-2xl font-semibold mb-2">No upcoming events</h3>
            <p className="text-[var(--fg-1)]">Check back later for new dates and venues.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <Link key={event.id} href={`/events/${event.slug}`} className="block group">
                <div className="dx-hover-card h-full rounded-2xl overflow-hidden border border-[var(--stroke)] bg-[var(--card)] flex flex-col">
                  {event.coverImage ? (
                    <div className="h-48 w-full overflow-hidden relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={event.coverImage}
                        alt={event.title}
                        className="object-cover w-full h-full transform group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#020202] to-transparent"></div>
                    </div>
                  ) : (
                    <div className="h-48 w-full bg-gradient-to-br from-[#1a0000] to-[#0a0a0a] flex items-center justify-center">
                      <span className="text-3xl font-bold opacity-30 tracking-widest">DRIFTX</span>
                    </div>
                  )}
                  
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center gap-4 text-sm text-[var(--fg-1)] mb-3">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-[#e60000]" />
                        <span>{new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4 text-[#e60000]" />
                        <span>{event.location}</span>
                      </div>
                    </div>
                    
                    <h3 className="text-2xl font-bold mb-2 dx-hover-text group-hover:text-white transition-colors">{event.title}</h3>
                    
                    <div className="mt-auto pt-6 flex items-center justify-between">
                      <div className="text-sm">
                        <span className="text-[var(--fg-1)]">Tickets from </span>
                        <span className="font-bold text-[#e60000]">
                          {event.ticketTypes.length > 0 
                            ? `₹${Math.min(...event.ticketTypes.map(t => t.price)) / 100}` 
                            : 'TBA'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm font-semibold text-white group-hover:text-[#e60000] transition-colors">
                        Book Now <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
