"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import type { AttendeeData } from "./useTicketBooking";

const inputClass =
  "w-full rounded-xl border bg-[var(--glass)] px-4 py-3 text-[var(--fg-0)] placeholder:text-[var(--fg-1)] outline-none transition-all focus:border-[var(--accent)] focus:bg-[var(--card-strong)]";

export function BookingForm({ 
  onSubmit, 
  onBack 
}: { 
  onSubmit: (data: AttendeeData) => void; 
  onBack: () => void;
}) {
  const [formData, setFormData] = useState<AttendeeData>({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    notes: "",
  });

  const [errors, setErrors] = useState<Partial<AttendeeData>>({});

  const validate = () => {
    const newErrors: Partial<AttendeeData> = {};
    if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!formData.email.trim() || !/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = "Valid email is required";
    if (!formData.phone.trim() || !/^\+?[0-9\s-]{7,20}$/.test(formData.phone)) newErrors.phone = "Valid phone number is required";
    if (!formData.city.trim()) newErrors.city = "City is required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  return (
    <div className="dx-hover-card w-full rounded-[24px] border border-[var(--stroke)] bg-[var(--card)] p-6 backdrop-blur-md sm:p-8">
      <h3 className="mb-6 text-2xl font-mono font-bold uppercase text-[var(--fg-0)]">Attendee Details</h3>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--fg-1)]">Full Name *</label>
            <input 
              type="text" 
              value={formData.fullName}
              onChange={(e) => setFormData({...formData, fullName: e.target.value})}
              className={cn(
                inputClass,
                errors.fullName ? "border-[var(--accent)]" : "border-[var(--stroke)]"
              )}
              placeholder="e.g. Rahul Sharma"
            />
            {errors.fullName && <p className="text-xs text-[var(--accent)]">{errors.fullName}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--fg-1)]">Email Address *</label>
            <input 
              type="email" 
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className={cn(
                inputClass,
                errors.email ? "border-[var(--accent)]" : "border-[var(--stroke)]"
              )}
              placeholder="e.g. rahul@example.com"
            />
            {errors.email && <p className="text-xs text-[var(--accent)]">{errors.email}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--fg-1)]">Phone Number *</label>
            <input 
              type="tel" 
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              className={cn(
                inputClass,
                errors.phone ? "border-[var(--accent)]" : "border-[var(--stroke)]"
              )}
              placeholder="10-digit mobile number"
            />
            {errors.phone && <p className="text-xs text-[var(--accent)]">{errors.phone}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--fg-1)]">City *</label>
            <input 
              type="text" 
              value={formData.city}
              onChange={(e) => setFormData({...formData, city: e.target.value})}
              className={cn(
                inputClass,
                errors.city ? "border-[var(--accent)]" : "border-[var(--stroke)]"
              )}
              placeholder="e.g. Mumbai"
            />
            {errors.city && <p className="text-xs text-[var(--accent)]">{errors.city}</p>}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-[var(--fg-1)]">Additional Notes (Optional)</label>
          <textarea 
            value={formData.notes}
            onChange={(e) => setFormData({...formData, notes: e.target.value})}
            className={`${inputClass} min-h-[100px] resize-none`}
            placeholder="Any special requests or accessibility needs?"
          />
        </div>

        <div className="rounded-xl bg-[rgba(var(--accent-rgb),0.08)] border border-[rgba(var(--accent-rgb),0.22)] p-4 text-sm text-[var(--fg-0)]">
          <p className="font-bold mb-1">UPI Payment Supported</p>
          <p className="text-[var(--fg-1)] mb-2">
            Pay with UPI apps like Google Pay, PhonePe, Paytm, BHIM, or scan QR in Razorpay Checkout where available.
          </p>
          <p className="text-xs text-[var(--fg-1)] italic">
            If UPI QR is not visible, check Razorpay dashboard payment method settings or try mobile/desktop as appropriate.
          </p>
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-[var(--stroke)]">
          <button 
            type="button"
            onClick={onBack}
            data-cursor-text="BACK"
            className="px-6 py-3 rounded-full text-sm font-bold text-[var(--fg-1)] hover:text-[var(--fg-0)] transition-colors"
          >
            BACK
          </button>
          <button 
            type="submit"
            data-cursor-text="CONFIRM"
            className="px-8 py-3 rounded-full text-sm font-bold bg-[var(--accent)] text-white hover:bg-[var(--accent-strong)] hover:shadow-[0_0_20px_rgba(var(--accent-rgb),0.4)] transition-all dx-hover-card"
          >
            CONFIRM BOOKING
          </button>
        </div>
      </form>
    </div>
  );
}
