"use client";

import { useState } from "react";
import { Mail } from "lucide-react";

export function TicketActionClient({ bookingId, isPaid }: { bookingId: string, isPaid: boolean }) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const resendEmail = async () => {
    if (!isPaid) return;
    
    setLoading(true);
    setStatus("idle");
    
    try {
      const res = await fetch("/api/admin/bookings/resend-ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId })
      });
      
      if (res.ok) {
        setStatus("success");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    } finally {
      setLoading(false);
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  if (!isPaid) {
    return (
      <span className="text-white/30 text-xs italic">Unpaid</span>
    );
  }

  return (
    <div className="flex justify-end items-center gap-2">
      <button 
        onClick={resendEmail}
        disabled={loading}
        className="flex items-center gap-2 h-8 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-xs font-bold uppercase tracking-wider text-white/80 transition hover:bg-white/[0.1] disabled:opacity-50"
      >
        <Mail className="w-3 h-3" />
        {loading ? "Sending..." : "Resend Email"}
      </button>
      
      {status === "success" && <span className="text-green-500 text-xs font-bold">Sent!</span>}
      {status === "error" && <span className="text-red-500 text-xs font-bold">Error</span>}
    </div>
  );
}
