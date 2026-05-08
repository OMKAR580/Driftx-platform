'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CheckoutForm({ event, ticketTypes }: { event: any, ticketTypes: any[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    ticketTypeId: ticketTypes[0]?.id || '',
    quantity: 1,
    name: '',
    email: '',
    phone: '',
    college: '',
    city: ''
  });

  const selectedTicket = ticketTypes.find(t => t.id === formData.ticketTypeId);
  const totalAmount = selectedTicket ? (selectedTicket.price * formData.quantity) / 100 : 0;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Create payment order
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: event.id,
          ...formData,
          quantity: Number(formData.quantity)
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to initialize checkout');
      }

      // Simulate payment redirect (Integration Point for Razorpay/Stripe)
      // In a real app, you would open Razorpay checkout here.
      // We will redirect to a simulated payment gateway page.
      router.push(`/payment/simulate?orderId=${data.paymentOrderId}`);

    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Form Section */}
      <div className="lg:col-span-2">
        <form onSubmit={handleSubmit} className="dx-hover-card rounded-2xl p-8 border border-[var(--stroke)] bg-[var(--card)] space-y-6">
          <h3 className="text-xl font-bold border-b border-[var(--stroke)] pb-4">Attendee Details</h3>
          
          {error && (
            <div className="p-4 bg-[rgba(230,0,0,0.1)] border border-[#e60000] rounded-xl text-[#ff6b6b]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[var(--fg-1)] mb-2">Full Name *</label>
              <input 
                required 
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full bg-[rgba(0,0,0,0.3)] border border-[var(--stroke)] rounded-xl px-4 py-3 text-white focus:border-[#e60000] focus:outline-none transition-colors" 
                placeholder="John Doe" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--fg-1)] mb-2">Email Address *</label>
              <input 
                required 
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-[rgba(0,0,0,0.3)] border border-[var(--stroke)] rounded-xl px-4 py-3 text-white focus:border-[#e60000] focus:outline-none transition-colors" 
                placeholder="john@example.com" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--fg-1)] mb-2">Phone Number *</label>
              <input 
                required 
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full bg-[rgba(0,0,0,0.3)] border border-[var(--stroke)] rounded-xl px-4 py-3 text-white focus:border-[#e60000] focus:outline-none transition-colors" 
                placeholder="+91 9876543210" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--fg-1)] mb-2">City</label>
              <input 
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="w-full bg-[rgba(0,0,0,0.3)] border border-[var(--stroke)] rounded-xl px-4 py-3 text-white focus:border-[#e60000] focus:outline-none transition-colors" 
                placeholder="Mumbai" 
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-[var(--fg-1)] mb-2">College / Organization</label>
              <input 
                name="college"
                value={formData.college}
                onChange={handleChange}
                className="w-full bg-[rgba(0,0,0,0.3)] border border-[var(--stroke)] rounded-xl px-4 py-3 text-white focus:border-[#e60000] focus:outline-none transition-colors" 
                placeholder="University Name" 
              />
            </div>
          </div>

          <h3 className="text-xl font-bold border-b border-[var(--stroke)] pb-4 pt-4">Ticket Selection</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[var(--fg-1)] mb-2">Ticket Type</label>
              <select 
                name="ticketTypeId"
                value={formData.ticketTypeId}
                onChange={handleChange}
                className="w-full bg-[rgba(0,0,0,0.3)] border border-[var(--stroke)] rounded-xl px-4 py-3 text-white focus:border-[#e60000] focus:outline-none transition-colors appearance-none"
              >
                {ticketTypes.map(t => (
                  <option key={t.id} value={t.id} className="bg-[#0a0a0a] text-white">
                    {t.name} - ₹{t.price / 100}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--fg-1)] mb-2">Quantity</label>
              <select 
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                className="w-full bg-[rgba(0,0,0,0.3)] border border-[var(--stroke)] rounded-xl px-4 py-3 text-white focus:border-[#e60000] focus:outline-none transition-colors appearance-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                  <option key={num} value={num} className="bg-[#0a0a0a] text-white">{num}</option>
                ))}
              </select>
            </div>
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#e60000] hover:bg-[#cc0000] text-white font-bold py-4 rounded-xl transition-colors shadow-[0_0_20px_rgba(230,0,0,0.3)] mt-8 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : `Pay ₹${totalAmount}`}
          </button>
        </form>
      </div>

      {/* Order Summary */}
      <div>
        <div className="rounded-2xl p-6 border border-[var(--stroke)] bg-[#0a0a0a] sticky top-24">
          <h3 className="text-xl font-bold mb-6 border-b border-[var(--stroke)] pb-4">Order Summary</h3>
          
          <div className="space-y-4 mb-6">
            <div className="flex justify-between text-[var(--fg-1)]">
              <span>Ticket ({formData.quantity}x)</span>
              <span className="text-white">₹{selectedTicket ? (selectedTicket.price * formData.quantity) / 100 : 0}</span>
            </div>
            <div className="flex justify-between text-[var(--fg-1)]">
              <span>Taxes & Fees</span>
              <span className="text-white">Included</span>
            </div>
          </div>
          
          <div className="border-t border-[var(--stroke)] pt-4 flex justify-between items-end">
            <span className="font-bold">Total</span>
            <span className="text-3xl font-bold text-[#e60000]">₹{totalAmount}</span>
          </div>
          
          <div className="mt-8 text-xs text-[var(--fg-1)] text-center leading-relaxed">
            By proceeding, you agree to our Terms of Service and Event Policies. 
            All sales are final.
          </div>
        </div>
      </div>
    </div>
  );
}
