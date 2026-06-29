"use client";

import { Calendar, MapPin, Tag, Users } from "lucide-react";

import { BookingState } from "./useTicketBooking";

export function BookingSummary({
  state,
  onQuantityChange,
  showCheckoutButton = false,
  onCheckout,
}: {
  state: BookingState;
  onQuantityChange?: (q: number) => void;
  showCheckoutButton?: boolean;
  onCheckout?: () => void;
}) {
  const { selectedEvent, selectedZone, selectedTicketType, quantity } = state;

  if (!selectedEvent) return null;

  const basePrice = selectedTicketType ? selectedTicketType.price : selectedEvent.startingPrice;
  const zoneMultiplier = selectedZone ? selectedZone.baseMultiplier : 1;
  const unitPrice = Math.round(basePrice * zoneMultiplier);
  const subtotal = unitPrice * quantity;
  const platformFee = Math.round(subtotal * 0.05);
  const total = subtotal + platformFee;

  return (
    <div className="dx-hover-card sticky top-24 w-full rounded-[24px] border border-[var(--stroke)] bg-[var(--card)] p-6 shadow-2xl">
      <h3 className="mb-6 text-xl font-mono font-bold uppercase text-[var(--fg-0)]">Booking Summary</h3>

      <div className="space-y-4">
        <div className="flex items-start gap-3 border-b border-[var(--stroke)] pb-4">
          <div className="mt-1 rounded-full bg-[var(--glass)] p-2 text-[var(--accent)]">
            <Calendar className="h-4 w-4" />
          </div>
          <div>
            <div className="font-bold text-[var(--fg-0)]">{selectedEvent.name}</div>
            <div className="text-sm text-[var(--fg-1)]">
              {new Date(selectedEvent.date).toLocaleDateString()} | {selectedEvent.time}
            </div>
          </div>
        </div>

        {selectedZone ? (
          <div className="flex items-start gap-3 border-b border-[var(--stroke)] pb-4">
            <div className="mt-1 rounded-full bg-[var(--glass)] p-2 text-[var(--accent)]">
              <MapPin className="h-4 w-4" />
            </div>
            <div>
              <div className="font-bold text-[var(--fg-0)]">{selectedZone.name}</div>
              <div className="text-sm text-[var(--fg-1)]">Zone Selection</div>
            </div>
          </div>
        ) : null}

        {selectedTicketType ? (
          <div className="flex items-start gap-3 border-b border-[var(--stroke)] pb-4">
            <div className="mt-1 rounded-full bg-[var(--glass)] p-2 text-[var(--accent)]">
              <Tag className="h-4 w-4" />
            </div>
            <div className="w-full">
              <div className="flex justify-between gap-4 font-bold text-[var(--fg-0)]">
                <span>{selectedTicketType.name}</span>
                <span>Rs {unitPrice}</span>
              </div>
              <div className="text-sm text-[var(--fg-1)]">Ticket Tier</div>
            </div>
          </div>
        ) : null}

        {selectedTicketType && onQuantityChange ? (
          <div className="flex items-center justify-between border-b border-[var(--stroke)] pb-4 pt-2">
            <div className="flex items-center gap-2 text-[var(--fg-1)]">
              <Users className="h-4 w-4" />
              <span className="text-sm">Quantity</span>
            </div>
            <div className="flex items-center gap-3 rounded-full border border-[var(--stroke)] bg-[var(--glass)] px-3 py-1">
              <button
                onClick={() => onQuantityChange(quantity - 1)}
                className="text-[var(--fg-1)] hover:text-[var(--fg-0)]"
                disabled={quantity <= 1}
              >
                -
              </button>
              <span className="w-4 text-center text-sm font-bold text-[var(--fg-0)]">{quantity}</span>
              <button
                onClick={() => onQuantityChange(quantity + 1)}
                className="text-[var(--fg-1)] hover:text-[var(--fg-0)]"
                disabled={quantity >= 10}
              >
                +
              </button>
            </div>
          </div>
        ) : null}

        {selectedTicketType && selectedZone ? (
          <div className="space-y-2 pt-2">
            <div className="flex justify-between text-sm text-[var(--fg-1)]">
              <span>Subtotal ({quantity} x Rs {unitPrice})</span>
              <span>Rs {subtotal}</span>
            </div>
            <div className="flex justify-between text-sm text-[var(--fg-1)]">
              <span>Platform Fee (5%)</span>
              <span>Rs {platformFee}</span>
            </div>
            <div className="mt-4 flex justify-between border-t border-[var(--stroke)] pt-4 text-xl font-bold text-[var(--fg-0)]">
              <span>Total Amount</span>
              <span className="text-[var(--accent)]">Rs {total}</span>
            </div>
          </div>
        ) : null}

        {showCheckoutButton && selectedTicketType && selectedZone ? (
          <button
            onClick={onCheckout}
            data-cursor-text="PAY"
            className="dx-hover-card mt-6 w-full rounded-full bg-[var(--accent)] py-4 text-sm font-bold tracking-widest text-white transition-all hover:bg-[var(--accent-strong)] hover:shadow-[0_0_20px_rgba(var(--accent-rgb),0.4)]"
          >
            PROCEED TO CHECKOUT
          </button>
        ) : null}
      </div>
    </div>
  );
}
