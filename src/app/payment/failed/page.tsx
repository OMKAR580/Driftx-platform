import React from 'react';
import Link from 'next/link';
import { XCircle } from 'lucide-react';

export default async function PaymentFailedPage({ searchParams }: { searchParams: Promise<{ orderId?: string }> }) {
  const resolvedParams = await searchParams;
  const orderId = resolvedParams.orderId;

  return (
    <div className="min-h-screen pt-32 pb-12 dx-bg flex items-center justify-center">
      <div className="max-w-md w-full px-6">
        <div className="dx-hover-card rounded-2xl p-8 border border-[var(--stroke)] bg-[#0d0d0f] text-center shadow-2xl">
          <div className="w-20 h-20 bg-[var(--accent)] bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-10 h-10 text-[var(--accent)]" />
          </div>
          
          <h1 className="text-3xl font-bold mb-4 text-[var(--accent)]">Payment Failed</h1>
          <p className="text-[var(--fg-1)] mb-8">
            We could not process your payment. No money was deducted. Please try again.
          </p>
          {orderId ? (
            <p className="mb-6 rounded-xl border border-[var(--stroke)] bg-[var(--glass)] px-4 py-3 font-mono text-xs text-[var(--fg-2)]">
              Order ID: {orderId}
            </p>
          ) : null}

          <div className="space-y-4">
            <Link 
              href="/events"
              className="block w-full bg-[var(--accent)] hover:bg-[var(--accent-strong)] text-white font-bold py-4 rounded-xl transition-colors"
            >
              Back to Events
            </Link>
            
            <Link 
              href="/"
              className="block w-full border border-[var(--stroke)] hover:bg-[rgba(255,255,255,0.05)] text-white font-bold py-4 rounded-xl transition-colors"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
