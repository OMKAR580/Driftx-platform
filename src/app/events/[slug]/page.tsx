import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/server/db';
import { cookies } from 'next/headers';

import { Calendar, MapPin, Users, Info, ChevronRight, Check } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  await cookies();
  const resolvedParams = await params;
  const event = await prisma.event.findUnique({

    where: { slug: resolvedParams.slug, isActive: true },
    include: { ticketTypes: true },
  });

  if (!event) {
    notFound();
  }

  return (
    <div className="min-h-screen pt-24 pb-12 dx-bg">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-[var(--fg-1)] mb-8">
          <Link href="/events" className="hover:text-white transition-colors">Events</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-white">{event.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <div className="rounded-2xl overflow-hidden border border-[var(--stroke)] bg-[var(--card)]">
              {event.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={event.coverImage} alt={event.title} className="w-full h-auto object-cover max-h-[400px]" />
              ) : (
                <div className="w-full h-64 bg-gradient-to-br from-[#1a0000] to-[#0a0a0a] flex items-center justify-center">
                   <span className="text-4xl font-bold opacity-30 tracking-widest">DRIFTX EVENT</span>
                </div>
              )}
            </div>

            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-6">{event.title}</h1>
              
              <div className="flex flex-wrap gap-6 mb-8 text-[var(--fg-1)]">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#e60000]" />
                  <span className="text-lg">{new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#e60000]" />
                  <span className="text-lg">{event.location}</span>
                </div>
              </div>

              <div className="prose prose-invert max-w-none text-[var(--fg-1)]">
                <h3 className="text-2xl font-semibold text-white mb-4">About this event</h3>
                <p className="whitespace-pre-line text-lg leading-relaxed">
                  {event.description || "Join us for an unforgettable motorsport experience. Get ready for adrenaline, speed, and precision."}
                </p>
              </div>
            </div>
          </div>

          {/* Sidebar / Tickets */}
          <div className="space-y-6">
            <div className="dx-hover-card rounded-2xl p-6 border border-[var(--stroke)] bg-[var(--card)] sticky top-24">
              <h3 className="text-2xl font-bold mb-6 border-b border-[var(--stroke)] pb-4">Select Tickets</h3>
              
              {event.ticketTypes.length === 0 ? (
                <p className="text-[var(--fg-1)] py-4">Tickets are not yet available for this event.</p>
              ) : (
                <div className="space-y-4 mb-6">
                  {event.ticketTypes.map((ticket) => (
                    <div key={ticket.id} className="p-4 rounded-xl border border-[var(--stroke)] bg-[rgba(0,0,0,0.2)] hover:border-[#e60000] transition-colors cursor-pointer group">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-bold text-lg group-hover:text-[#e60000] transition-colors">{ticket.name}</h4>
                          <p className="text-sm text-[var(--fg-1)]">{ticket.description}</p>
                        </div>
                        <div className="text-xl font-bold">₹{ticket.price / 100}</div>
                      </div>
                      <div className="flex justify-between items-center mt-4">
                        <div className="text-xs px-2 py-1 bg-[rgba(255,255,255,0.1)] rounded text-[var(--fg-1)]">
                          {ticket.capacity === 0 ? 'Available' : 
                           (ticket.capacity - ticket.sold > 0 ? `${ticket.capacity - ticket.sold} left` : 'Sold Out')}
                        </div>
                        
                        {(ticket.capacity === 0 || ticket.capacity - ticket.sold > 0) && (
                           <div className="w-6 h-6 rounded-full border border-[var(--stroke)] flex items-center justify-center group-hover:border-[#e60000] group-hover:bg-[#e60000]">
                             <Check className="w-4 h-4 text-white opacity-0 group-hover:opacity-100" />
                           </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {event.ticketTypes.length > 0 && (
                <Link 
                  href={`/checkout/${event.id}`}
                  className="w-full block text-center bg-[#e60000] hover:bg-[#cc0000] text-white font-bold py-4 rounded-xl transition-colors shadow-[0_0_20px_rgba(230,0,0,0.3)] hover:shadow-[0_0_30px_rgba(230,0,0,0.5)]"
                >
                  Proceed to Checkout
                </Link>
              )}
            </div>
            
            {/* Organizer Info */}
            <div className="rounded-2xl p-6 border border-[var(--stroke)] bg-[var(--card)]">
               <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#1a0000] flex items-center justify-center flex-shrink-0">
                    <Users className="w-6 h-6 text-[#e60000]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">Organized by DriftX</h4>
                    <p className="text-sm text-[var(--fg-1)] mt-1">Premium motorsport event organizers. Redefining the Indian car scene.</p>
                  </div>
               </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
