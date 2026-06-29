"use client";

import { motion } from "framer-motion";
import { QrCode, X } from "lucide-react";
import QRCode from "react-qr-code";

import type { BookingState } from "./useTicketBooking";

export function MockPassModal({
  state,
  onClose,
}: {
  state: BookingState;
  onClose: () => void;
}) {
  const { selectedEvent, selectedTicketType, quantity, bookingResponse } = state;

  if (!selectedEvent || !selectedTicketType) return null;

  const bookingRef = bookingResponse?.bookingRefId || "DX-PENDING";
  const paymentId = bookingResponse?.razorpayPaymentId || "PAYMENT-PENDING";
  const amount = bookingResponse?.amount ? Math.round(bookingResponse.amount / 100).toLocaleString() : "0";
  const ticketUrl = bookingResponse?.ticketToken
    ? `/verify-ticket?token=${bookingResponse.ticketToken}`
    : "/verify-ticket";
  const qrValue =
    bookingResponse?.ticketToken && typeof window !== "undefined"
      ? `${window.location.origin}${ticketUrl}`
      : "";

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/65 backdrop-blur-sm"
        onClick={onClose}
      />

      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="dx-hover-card relative w-full max-w-md overflow-hidden rounded-[24px] border border-[var(--stroke)] bg-[var(--card)] shadow-[var(--shadow-strong)]"
      >
        <div className="bg-[var(--accent)] py-3 text-center">
          <span className="font-mono text-sm font-bold tracking-[0.2em] text-white">
            OFFICIAL DRIFTX PASS
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-[52px] z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--stroke)] bg-[var(--glass)] text-[var(--fg-1)] transition-colors hover:bg-[rgba(var(--accent-rgb),0.12)] hover:text-[var(--fg-0)]"
          aria-label="Close pass"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="p-8">
          <div className="mb-6 flex justify-center">
            <div className="flex items-center justify-center rounded-2xl border border-[var(--stroke)] bg-white p-4 shadow-[var(--shadow-soft)]">
              {bookingResponse?.ticketToken ? (
                <QRCode value={qrValue} size={120} />
              ) : (
                <QrCode className="h-16 w-16 text-black/40" />
              )}
            </div>
          </div>

          <div className="mb-8 text-center">
            <div className="mb-1 text-xs font-bold uppercase tracking-widest text-green-500">
              Payment Verified & Confirmed
            </div>
            <h2 className="text-2xl font-bold text-[var(--fg-0)]">{selectedEvent.name}</h2>
            <p className="mt-1 text-sm text-[var(--fg-1)]">
              {new Date(selectedEvent.date).toLocaleDateString()} | {selectedEvent.time}
            </p>
          </div>

          <div className="space-y-3 rounded-xl border border-[var(--stroke)] bg-[var(--glass)] p-4">
            <div className="flex justify-between gap-4 border-b border-[var(--stroke)] pb-2">
              <span className="text-xs uppercase tracking-wider text-[var(--fg-1)]">Reference</span>
              <span className="font-mono font-bold text-[var(--fg-0)]">{bookingRef}</span>
            </div>
            <div className="flex justify-between gap-4 border-b border-[var(--stroke)] pb-2">
              <span className="text-xs uppercase tracking-wider text-[var(--fg-1)]">Payment ID</span>
              <span className="font-mono text-[10px] uppercase text-[var(--fg-1)]">{paymentId}</span>
            </div>
            <div className="flex justify-between gap-4 border-b border-[var(--stroke)] pb-2">
              <span className="text-xs uppercase tracking-wider text-[var(--fg-1)]">Ticket</span>
              <span className="text-right font-bold text-[var(--fg-0)]">
                {selectedTicketType.name} (x{quantity})
              </span>
            </div>
            <div className="flex justify-between gap-4 border-b border-[var(--stroke)] pb-2">
              <span className="text-xs uppercase tracking-wider text-[var(--fg-1)]">Amount Paid</span>
              <span className="font-bold text-green-500">Rs {amount}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-xs uppercase tracking-wider text-[var(--fg-1)]">Status</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-green-500">Paid</span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            {bookingResponse?.emailSent === false && (
              <div className="rounded-xl border border-orange-500/20 bg-orange-500/10 p-3 text-center">
                <p className="text-xs text-orange-400">
                  Ticket generated. Email delivery not configured. Please save this pass.
                </p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-full border border-[var(--stroke)] bg-[var(--glass)] py-3 text-xs font-bold uppercase tracking-wider text-[var(--fg-0)] transition-colors hover:bg-[rgba(var(--accent-rgb),0.12)]"
                data-cursor-text="SAVE"
              >
                Download Pass
              </button>
              <a
                href={ticketUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center rounded-full bg-[var(--accent)] py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[var(--accent-strong)]"
                data-cursor-text="VERIFY"
              >
                Verify Online
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
