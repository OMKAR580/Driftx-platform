import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@/server/db';
import { cookies } from 'next/headers';
import CheckoutForm from './CheckoutForm';


export const dynamic = 'force-dynamic';

export default async function CheckoutPage({ params }: { params: Promise<{ eventId: string }> }) {
  await cookies();
  const resolvedParams = await params;

  
  const event = await prisma.event.findUnique({
    where: { id: resolvedParams.eventId, isActive: true },
    include: { ticketTypes: true },
  });

  if (!event || event.ticketTypes.length === 0) {
    notFound();
  }

  return (
    <div className="min-h-screen pt-24 pb-12 dx-bg">
      <div className="max-w-4xl mx-auto px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Secure Checkout</h1>
          <p className="text-[var(--fg-1)]">Complete your registration for <span className="text-white font-semibold">{event.title}</span></p>
        </div>

        <CheckoutForm event={event} ticketTypes={event.ticketTypes} />
      </div>
    </div>
  );
}
