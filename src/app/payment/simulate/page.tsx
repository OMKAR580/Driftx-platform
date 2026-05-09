'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

function PaymentSimulationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!orderId) {
      router.push('/events');
    }
  }, [orderId, router]);

  const handlePayment = async (status: 'SUCCESS' | 'FAILED') => {
    setLoading(true);
    try {
      const res = await fetch('/api/payment/webhook-simulator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status }),
      });

      if (!res.ok) throw new Error('Payment processing failed');

      if (status === 'SUCCESS') {
        router.push(`/payment/success?orderId=${orderId}`);
      } else {
        router.push(`/payment/failed?orderId=${orderId}`);
      }
    } catch (error) {
      console.error(error);
      router.push(`/payment/failed?orderId=${orderId}`);
    }
  };

  if (!orderId) return null;

  return (
    <div className="min-h-screen pt-32 pb-12 dx-bg flex items-center justify-center">
      <div className="max-w-md w-full px-6">
        <div className="dx-hover-card rounded-2xl p-8 border border-[var(--stroke)] bg-[#0d0d0f] text-center shadow-2xl">
          <div className="w-16 h-16 bg-[#e10600] bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShieldAlert className="w-8 h-8 text-[#e10600]" />
          </div>
          
          <h1 className="text-2xl font-bold mb-2">Simulated Payment Gateway</h1>
          <p className="text-[var(--fg-1)] mb-8 text-sm">
            This is a placeholder for Razorpay/Stripe. Do not enter real card details.
          </p>

          <div className="space-y-4">
            <button
              onClick={() => handlePayment('SUCCESS')}
              disabled={loading}
              className="w-full bg-[#10b981] hover:bg-[#059669] text-white font-bold py-4 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-5 h-5" />
              Simulate Successful Payment
            </button>
            
            <button
              onClick={() => handlePayment('FAILED')}
              disabled={loading}
              className="w-full bg-[#e10600] hover:bg-[#c00500] text-white font-bold py-4 rounded-xl transition-colors"
            >
              Simulate Failed Payment
            </button>
          </div>
          
          {loading && (
            <div className="mt-6 text-[var(--fg-1)] text-sm animate-pulse">
              Processing secure payment...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PaymentSimulationPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen pt-32 pb-12 dx-bg flex items-center justify-center">
        <div className="text-white font-mono animate-pulse">Initializing Secure Gateway...</div>
      </div>
    }>
      <PaymentSimulationContent />
    </Suspense>
  );
}
