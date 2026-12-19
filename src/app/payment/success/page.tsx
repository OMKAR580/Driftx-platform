import React from 'react';
import Link from 'next/link';
import { prisma } from '@/server/db';
import { CheckCircle, Calendar, MapPin, Ticket } from 'lucide-react';
import { cookies } from 'next/headers';
import { verifyPaymentSuccessToken, signTicket } from '@/lib/ticketVerification';
import { getDevTicketBookingByOrderId, isDevTicketMode } from '@/lib/devTicketStore';
import { MOCK_EVENTS } from '@/components/tickets/ticketData';
import { TicketPassActions } from '@/components/tickets/TicketPassActions';



export const dynamic = 'force-dynamic';

export default async function PaymentSuccessPage({ searchParams }: { searchParams: Promise<{ token?: string | string[]; orderId?: string | string[] }> }) {
  await cookies();
  const resolvedParams = await searchParams;

  const rawToken = resolvedParams.token;
  const token = Array.isArray(rawToken) ? rawToken[0] : rawToken;

  if (!token) {
    return (
      <div className="min-h-screen pt-32 pb-12 dx-bg flex items-center justify-center">
         <div className="text-center">
            <h1 className="text-3xl font-bold mb-4">Payment Processed</h1>
            <p className="text-[var(--fg-1)] mb-8">Your payment has been processed securely.</p>
            <Link href="/" className="px-6 py-3 bg-[rgba(255,255,255,0.1)] rounded-xl hover:bg-[rgba(255,255,255,0.2)] transition-colors">Return Home</Link>
         </div>
      </div>
    );
  }

  const orderId = verifyPaymentSuccessToken(token);

  if (!orderId) {
    return (
      <div className="min-h-screen pt-32 pb-12 dx-bg flex items-center justify-center">
         <div className="text-center">
            <h1 className="text-3xl font-bold mb-4 text-red-400">Link Expired</h1>
            <p className="text-[var(--fg-1)] mb-8">This confirmation link is invalid or has expired.</p>
            <Link href="/" className="px-6 py-3 bg-[rgba(255,255,255,0.1)] rounded-xl hover:bg-[rgba(255,255,255,0.2)] transition-colors">Return Home</Link>
         </div>
      </div>
    );
  }

  type SuccessViewData = {
    bookingId: string;
    bookingRefId: string;
    eventId: string;
    quantity: number;
    ticketTypeName: string;
    zoneName: string;
    amountPaise: number;
    eventTitle: string;
    eventDate: string | Date;
    eventLocation: string;
    userName: string;
    email: string;
    phone: string;
  };

  let viewData: SuccessViewData | null = null;

  try {
    const booking = await prisma.ticketBooking.findFirst({
      where: {
        OR: [
          { paymentOrderId: orderId },
          { paymentOrder: { providerOrderId: orderId } },
        ],
      },
      include: {
        event: true,
        ticketType: true,
      },
    });

    if (booking && booking.paymentStatus === 'SUCCESS') {
      viewData = {
        bookingId: booking.id,
        bookingRefId: booking.bookingRefId,
        eventId: booking.eventId,
        quantity: booking.quantity,
        ticketTypeName: booking.ticketType.name,
        zoneName: booking.zoneName,
        amountPaise: booking.amount,
        eventTitle: booking.event.title,
        eventDate: booking.event.date,
        eventLocation: booking.event.location,
        userName: booking.userName,
        email: booking.email,
        phone: booking.phone,
      };
    }
  } catch {
    // Fall through to devTicketStore when DB is unavailable in dev mode.
  }

  if (!viewData && isDevTicketMode()) {
    const devBooking = getDevTicketBookingByOrderId(orderId);
    if (devBooking && devBooking.status === 'SUCCESS') {
      const mockEvent = MOCK_EVENTS.find((e) => e.id === devBooking.pricing.eventId);
      viewData = {
        bookingId: devBooking.id,
        bookingRefId: devBooking.bookingRefId,
        eventId: devBooking.pricing.eventId,
        quantity: devBooking.pricing.quantity,
        ticketTypeName: devBooking.pricing.ticketTypeName,
        zoneName: devBooking.pricing.zoneName,
        amountPaise: devBooking.pricing.totalAmountPaise,
        eventTitle: devBooking.pricing.eventName,
        eventDate: mockEvent?.date ?? new Date().toISOString(),
        eventLocation: mockEvent ? `${mockEvent.venue}, ${mockEvent.city}` : devBooking.pricing.zoneName,
        userName: devBooking.attendee.fullName,
        email: devBooking.attendee.email,
        phone: devBooking.attendee.phone,
      };
    }
  }

  if (!viewData) {
    return (
      <div className="min-h-screen pt-32 pb-12 dx-bg flex items-center justify-center">
         <div className="text-center">
            <h1 className="text-3xl font-bold mb-4">Payment Not Confirmed</h1>
            <p className="text-[var(--fg-1)] mb-8">We could not verify this payment. If money was deducted, please contact support.</p>
            <Link href="/" className="px-6 py-3 bg-[rgba(255,255,255,0.1)] rounded-xl hover:bg-[rgba(255,255,255,0.2)] transition-colors">Return Home</Link>
         </div>
      </div>
    )
  }

  const eventDateLabel = new Date(viewData.eventDate).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const ticketToken = signTicket({
    bookingId: viewData.bookingId,
    bookingRef: viewData.bookingRefId,
    eventId: viewData.eventId,
    eventName: viewData.eventTitle,
    attendeeName: viewData.userName,
    ticketTypeName: viewData.ticketTypeName,
    zoneName: viewData.zoneName,
    quantity: viewData.quantity,
    paymentStatus: 'PAID',
    issuedAt: new Date().toISOString(),
  });

  return (
    <div className="min-h-screen pt-32 pb-12 dx-bg">
      <div className="max-w-2xl mx-auto px-6">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-[#10b981] bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-[#10b981]" />
          </div>
          <h1 className="text-4xl font-bold mb-4 text-[#10b981]">Booking Confirmed!</h1>
          <p className="text-xl text-[var(--fg-1)]">Your tickets to {viewData.eventTitle} are secured.</p>
        </div>

        <div className="dx-hover-card rounded-2xl border border-[var(--stroke)] bg-[var(--card)] overflow-hidden">
           <div className="bg-[var(--accent)] p-6 text-center text-white relative">
              <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#0d0d0f]"></div>
              <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#0d0d0f]"></div>

              <div className="text-sm uppercase tracking-widest mb-1 opacity-80">Booking Reference</div>
              <div className="text-3xl font-bold tracking-wider">{viewData.bookingRefId}</div>
           </div>

           <div className="p-8 space-y-6">
              <div className="flex items-start gap-4">
                 <div className="w-12 h-12 rounded-xl bg-[#1a0000] flex items-center justify-center flex-shrink-0">
                    <Ticket className="w-6 h-6 text-[var(--accent)]" />
                 </div>
                 <div>
                    <div className="text-sm text-[var(--fg-1)] mb-1">Ticket Details</div>
                    <div className="font-bold text-lg">{viewData.quantity}x {viewData.ticketTypeName}</div>
                    <div className="text-white mt-1">₹{viewData.amountPaise / 100}</div>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[var(--stroke)] pt-6">
                 <div>
                    <div className="flex items-center gap-2 text-sm text-[var(--fg-1)] mb-1">
                       <Calendar className="w-4 h-4 text-[var(--accent)]" />
                       Date
                    </div>
                    <div className="font-semibold text-white">
                      {new Date(viewData.eventDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                 </div>
                 <div>
                    <div className="flex items-center gap-2 text-sm text-[var(--fg-1)] mb-1">
                       <MapPin className="w-4 h-4 text-[var(--accent)]" />
                       Location
                    </div>
                    <div className="font-semibold text-white">{viewData.eventLocation}</div>
                 </div>
              </div>

              <div className="border-t border-[var(--stroke)] pt-6">
                 <div className="text-sm text-[var(--fg-1)] mb-1">Attendee</div>
                 <div className="font-bold text-white text-lg">{viewData.userName}</div>
                 <div className="text-[var(--fg-1)]">{viewData.email} | {viewData.phone}</div>
              </div>

              <TicketPassActions
                pass={{
                  bookingRefId: viewData.bookingRefId,
                  eventTitle: viewData.eventTitle,
                  eventDateLabel,
                  eventLocation: viewData.eventLocation,
                  attendeeName: viewData.userName,
                  attendeeEmail: viewData.email,
                  ticketTypeName: viewData.ticketTypeName,
                  zoneName: viewData.zoneName,
                  quantity: viewData.quantity,
                  amountRupees: Math.round(viewData.amountPaise / 100),
                  ticketToken,
                }}
              />
           </div>
        </div>

        <div className="mt-12 text-center space-x-4">
           <Link href="/events" className="inline-block px-8 py-4 border border-[var(--stroke)] bg-[rgba(0,0,0,0.5)] text-white font-bold rounded-xl hover:bg-[rgba(255,255,255,0.1)] transition-colors">
              Browse More Events
           </Link>
        </div>

      </div>
    </div>
  );
}
