import React from 'react';
import Link from 'next/link';
import { prisma } from '@/server/db';
import { CheckCircle } from 'lucide-react';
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
    <div className="min-h-screen pt-32 pb-16 dx-bg">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-emerald-500/15 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-3 text-white">Booking Confirmed!</h1>
          <p className="text-base sm:text-lg text-[var(--fg-1)]">
            Your official pass for <span className="text-white font-semibold">{viewData.eventTitle}</span> is ready below.
          </p>
        </div>

        <TicketPassActions
          pass={{
            bookingRefId: viewData.bookingRefId,
            eventTitle: viewData.eventTitle,
            eventDateLabel,
            eventLocation: viewData.eventLocation,
            attendeeName: viewData.userName,
            attendeeEmail: viewData.email,
            attendeePhone: viewData.phone,
            ticketTypeName: viewData.ticketTypeName,
            zoneName: viewData.zoneName,
            quantity: viewData.quantity,
            amountRupees: Math.round(viewData.amountPaise / 100),
            ticketToken,
          }}
        />

        <div className="mt-12 text-center">
           <Link href="/events" className="inline-block px-8 py-3.5 border border-[var(--stroke)] bg-white/[0.04] text-white font-bold rounded-full hover:bg-white/[0.1] transition-colors">
              Browse More Events
           </Link>
        </div>

      </div>
    </div>
  );
}
