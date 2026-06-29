import Link from "next/link";
import { ExternalLink, TicketCheck, TimerReset, WalletCards } from "lucide-react";

import {
  AdminPageIntro,
  AdminTableShell,
  EmptyPanel,
  MetricCard,
  StatusPill,
  formatDateTime,
  formatINR,
} from "@/components/admin/AdminPrimitives";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/auth/requireAdmin";
import { TicketActionClient } from "./TicketActionClient";

export const dynamic = "force-dynamic";

export default async function AdminTicketsPage() {
  await requireAdmin();

  const tickets = await prisma.ticketBooking.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      event: { select: { title: true, slug: true, date: true, location: true } },
      ticketType: { select: { name: true } },
      paymentOrder: {
        select: {
          providerOrderId: true,
          transactions: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { providerPaymentId: true, status: true },
          },
        },
      },
    },
    take: 100,
  });

  const paidTickets = tickets.filter((ticket) => ticket.paymentStatus === "SUCCESS");
  const pendingTickets = tickets.filter((ticket) => ticket.paymentStatus === "PENDING");
  const revenue = paidTickets.reduce((sum, ticket) => sum + ticket.amount, 0);

  return (
    <div className="space-y-6">
      <AdminPageIntro
        eyebrow="Bookings"
        title="Ticket Command"
        description="Track every booking, payment state, pass delivery, and customer detail from one scan-friendly desk."
      >
        <div className="grid min-w-[360px] grid-cols-3 gap-3">
          <MetricCard label="Bookings" value={tickets.length} />
          <MetricCard label="Paid" value={paidTickets.length} tone="success" />
          <MetricCard label="Revenue" value={formatINR(revenue)} tone="accent" />
        </div>
      </AdminPageIntro>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-[22px] border border-white/10 bg-white/[0.035] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/46">
            <TicketCheck className="h-4 w-4 text-[var(--accent)]" /> Confirmed passes
          </div>
          <div className="mt-3 font-mono text-2xl text-white">{paidTickets.reduce((sum, ticket) => sum + ticket.quantity, 0)}</div>
        </div>
        <div className="rounded-[22px] border border-white/10 bg-white/[0.035] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/46">
            <TimerReset className="h-4 w-4 text-amber-200" /> Pending payments
          </div>
          <div className="mt-3 font-mono text-2xl text-white">{pendingTickets.length}</div>
        </div>
        <div className="rounded-[22px] border border-white/10 bg-white/[0.035] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/46">
            <WalletCards className="h-4 w-4 text-[var(--gold)]" /> Average order
          </div>
          <div className="mt-3 font-mono text-2xl text-white">{paidTickets.length ? formatINR(Math.round(revenue / paidTickets.length)) : "Rs 0"}</div>
        </div>
      </div>

      <AdminTableShell>
        <table className="w-full min-w-[1120px] border-collapse">
          <thead className="bg-white/[0.045] text-left text-xs font-bold uppercase tracking-[0.18em] text-white/50">
            <tr>
              <th className="p-4">Booking</th>
              <th className="p-4">Attendee</th>
              <th className="p-4">Event</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Payment</th>
              <th className="p-4 text-right">Pass</th>
            </tr>
          </thead>
          <tbody className="text-sm text-white/74">
            {tickets.map((ticket) => {
              const paymentRef = ticket.paymentOrder?.transactions[0]?.providerPaymentId ?? ticket.paymentOrder?.providerOrderId ?? "-";
              return (
                <tr key={ticket.id} className="border-t border-white/10 align-top transition hover:bg-white/[0.025]">
                  <td className="p-4 whitespace-nowrap">
                    <div className="font-mono text-xs text-white/58">{ticket.bookingRefId}</div>
                    <div className="mt-2 text-xs text-white/42">{formatDateTime(ticket.createdAt)}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-semibold text-white">{ticket.userName}</div>
                    <div className="mt-1 text-xs text-white/58">{ticket.email}</div>
                    <div className="mt-1 text-xs text-white/42">{ticket.phone}</div>
                    {(ticket.college || ticket.city) ? <div className="mt-2 text-xs text-white/42">{[ticket.college, ticket.city].filter(Boolean).join(" / ")}</div> : null}
                  </td>
                  <td className="p-4">
                    <div className="font-semibold text-white">{ticket.event?.title ?? "Unknown event"}</div>
                    <div className="mt-1 text-xs text-white/58">{ticket.ticketType?.name ?? "Ticket"} x {ticket.quantity}</div>
                    <div className="mt-1 text-xs text-white/42">{ticket.zoneName}</div>
                    {ticket.event?.slug ? (
                      <Link href={`/events/${ticket.event.slug}`} target="_blank" className="mt-3 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent)] hover:text-white">
                        <ExternalLink className="h-3.5 w-3.5" /> Preview event
                      </Link>
                    ) : null}
                  </td>
                  <td className="p-4 font-mono text-white">{formatINR(ticket.amount)}</td>
                  <td className="p-4">
                    <div className="flex flex-col gap-2">
                      <StatusPill status={ticket.paymentStatus} />
                      <StatusPill status={ticket.bookingStatus} />
                      <div className="max-w-[240px] truncate rounded-full border border-white/10 bg-black/25 px-3 py-1 font-mono text-[10px] text-white/42" title={paymentRef}>
                        {paymentRef}
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <TicketActionClient bookingId={ticket.id} isPaid={ticket.paymentStatus === "SUCCESS"} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </AdminTableShell>

      {tickets.length === 0 ? (
        <EmptyPanel title="No bookings yet" detail="Paid and pending ticket bookings will appear here as soon as customers begin checkout." />
      ) : null}
    </div>
  );
}
