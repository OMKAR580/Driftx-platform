"use client";

import { CheckCircle2, Star } from "lucide-react";

import { cn } from "@/lib/cn";
import { MOCK_TICKET_TYPES, TicketType } from "./ticketData";

export function TicketTypeSelector({
  selectedTicketType,
  onSelectTicketType,
  tickets = MOCK_TICKET_TYPES,
}: {
  selectedTicketType: TicketType | null;
  onSelectTicketType: (type: TicketType) => void;
  tickets?: TicketType[];
}) {
  return (
    <div className="w-full">
      <h3 className="mb-4 text-lg font-mono font-bold uppercase text-[var(--fg-0)]">Select Ticket Type</h3>

      <div className="flex flex-col gap-4">
        {tickets.map((ticket) => {
          const isSelected = selectedTicketType?.id === ticket.id;
          const isSoldOut = ticket.availableQuantity <= 0;

          return (
            <button
              key={ticket.id}
              type="button"
              onClick={() => !isSoldOut && onSelectTicketType(ticket)}
              data-cursor-text={isSoldOut ? "SOLD OUT" : isSelected ? "SELECTED" : "SELECT"}
              disabled={isSoldOut}
              className={cn(
                "dx-hover-card group relative w-full rounded-[16px] border p-5 text-left transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-55",
                isSelected
                  ? "border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.10)] shadow-[0_0_20px_rgba(var(--accent-rgb),0.2)]"
                  : "border-[var(--stroke)] bg-[var(--card)]",
              )}
            >
              {ticket.isRecommended ? (
                <div className="absolute -top-3 left-4 inline-flex items-center gap-1 rounded-full border border-[rgba(var(--accent-rgb),0.30)] bg-[var(--bg-0)] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent)] shadow-sm">
                  <Star className="h-3 w-3 fill-[var(--accent)]" /> Recommended
                </div>
              ) : null}

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h4 className={cn("text-lg font-bold transition-colors", isSelected ? "text-[var(--accent)]" : "text-[var(--fg-0)]")}>
                    {ticket.name}
                  </h4>
                  <ul className="mt-2 space-y-1">
                    {ticket.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2 text-sm text-[var(--fg-1)]">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="text-left sm:text-right">
                  <div className="text-2xl font-bold text-[var(--fg-0)]">Rs {ticket.price}</div>
                  <div className="text-xs text-[var(--fg-1)] mt-1">
                    {isSoldOut ? "Sold out" : ticket.availableQuantity >= 999 ? "Open capacity" : ticket.availableQuantity + " left"}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
