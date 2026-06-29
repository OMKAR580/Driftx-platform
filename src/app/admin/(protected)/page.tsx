import {
  Activity,
  CalendarDays,
  CreditCard,
  Inbox,
  TicketCheck,
  UserPlus,
  UsersRound,
  WalletCards,
} from "lucide-react";

import { AdminSalesChart, type SalesPoint } from "@/components/admin/AdminSalesChart";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/auth/requireAdmin";

export const dynamic = "force-dynamic";


function formatINRFromPaise(value: number) {
  return `INR ${(value / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

function startOfLocalDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function dayKey(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

function dayLabel(date: Date) {
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short" }).format(date);
}

function buildSalesSeries(bookings: { createdAt: Date; amount: number; quantity: number }[], start: Date) {
  const points = new Map<string, SalesPoint>();

  for (let index = 0; index < 14; index += 1) {
    const date = addDays(start, index);
    points.set(dayKey(date), {
      date: dayKey(date),
      label: dayLabel(date),
      revenue: 0,
      tickets: 0,
      orders: 0,
    });
  }

  for (const booking of bookings) {
    const key = dayKey(booking.createdAt);
    const point = points.get(key);
    if (!point) continue;

    point.revenue += Math.round(booking.amount / 100);
    point.tickets += booking.quantity;
    point.orders += 1;
  }

  return Array.from(points.values());
}

function getRevenueDelta(currentRevenue: number, previousRevenue: number) {
  if (previousRevenue <= 0) return currentRevenue > 0 ? 100 : 0;
  return ((currentRevenue - previousRevenue) / previousRevenue) * 100;
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "accent",
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof Activity;
  tone?: "accent" | "gold" | "rose";
}) {
  const toneClass =
    tone === "gold"
      ? "text-[var(--gold)] border-[rgba(var(--gold-rgb),0.25)] bg-[rgba(var(--gold-rgb),0.10)]"
      : tone === "rose"
        ? "text-rose-200 border-rose-300/20 bg-rose-400/10"
        : "text-[var(--accent)] border-[rgba(var(--accent-rgb),0.26)] bg-[rgba(var(--accent-rgb),0.10)]";

  return (
    <div className="rounded-[22px] border border-white/10 bg-[#07100e]/86 p-5 shadow-[0_18px_70px_rgba(0,0,0,0.34)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/42">{label}</div>
          <div className="mt-3 font-mono text-2xl leading-tight text-white">{value}</div>
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] border ${toneClass}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-4 h-px bg-white/10" />
      <p className="mt-3 text-sm leading-6 text-white/58">{detail}</p>
    </div>
  );
}

export default async function AdminOverview() {
  await requireAdmin();

  const today = startOfLocalDay(new Date());
  const seriesStart = addDays(today, -13);
  const previousStart = addDays(seriesStart, -14);

  const [
    inquiries,
    registrations,
    bookingLeads,
    pendingOrders,
    ticketBookingCount,
    paidSummary,
    successfulBookings,
    recentPaidBookings,
    activeEvents,
  ] = await Promise.all([
    prisma.inquiry.count({ where: { status: "NEW" } }),
    prisma.registration.count({ where: { status: "NEW" } }),
    prisma.bookingLead.count({ where: { status: "NEW" } }),
    prisma.paymentOrder.count({ where: { status: "PENDING" } }),
    prisma.ticketBooking.count(),
    prisma.ticketBooking.aggregate({
      _sum: { amount: true, quantity: true },
      where: { paymentStatus: "SUCCESS" },
    }),
    prisma.ticketBooking.findMany({
      where: { paymentStatus: "SUCCESS", createdAt: { gte: previousStart } },
      select: { createdAt: true, amount: true, quantity: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.ticketBooking.findMany({
      where: { paymentStatus: "SUCCESS" },
      orderBy: { createdAt: "desc" },
      include: { event: true, ticketType: true },
      take: 5,
    }),
    prisma.event.count({ where: { isActive: true, date: { gte: today } } }),
  ]);

  const currentBookings = successfulBookings.filter((booking) => booking.createdAt >= seriesStart);
  const previousBookings = successfulBookings.filter(
    (booking) => booking.createdAt >= previousStart && booking.createdAt < seriesStart,
  );
  const series = buildSalesSeries(currentBookings, seriesStart);
  const currentRevenue = currentBookings.reduce((sum, booking) => sum + booking.amount, 0);
  const previousRevenue = previousBookings.reduce((sum, booking) => sum + booking.amount, 0);
  const totalRevenue = paidSummary._sum.amount ?? 0;
  const paidTickets = paidSummary._sum.quantity ?? 0;
  const openWork = inquiries + registrations + bookingLeads + pendingOrders;
  const revenueDelta = getRevenueDelta(currentRevenue, previousRevenue);

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-[24px] border border-white/10 bg-[#07100e]/88 shadow-[0_24px_90px_rgba(0,0,0,0.42)]">
        <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="p-5 sm:p-6">
            <div className="inline-flex rounded-full border border-[rgba(var(--accent-rgb),0.28)] bg-[rgba(var(--accent-rgb),0.10)] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--accent)]">
              Control Room
            </div>
            <h2 className="mt-4 max-w-3xl font-mono text-3xl leading-tight text-white sm:text-4xl">
              Clean sales, leads, and payment signal in one place.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/62">
              Monitor paid tickets, pending payment work, lead queues, and upcoming event movement without hunting through every table.
            </p>
          </div>
          <div className="border-t border-white/10 p-5 lg:border-l lg:border-t-0">
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/42">Open Work</div>
            <div className="mt-3 font-mono text-5xl text-white">{openWork}</div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-white/42">Leads</div>
                <div className="mt-1 font-mono text-xl text-white">{inquiries + bookingLeads}</div>
              </div>
              <div>
                <div className="text-white/42">Payments</div>
                <div className="mt-1 font-mono text-xl text-white">{pendingOrders}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Paid Revenue"
          value={formatINRFromPaise(totalRevenue)}
          detail="Captured ticket revenue from successful payments."
          icon={WalletCards}
        />
        <MetricCard
          label="Paid Tickets"
          value={paidTickets.toLocaleString("en-IN")}
          detail={`${ticketBookingCount.toLocaleString("en-IN")} total ticket booking records.`}
          icon={TicketCheck}
          tone="gold"
        />
        <MetricCard
          label="Pending Payments"
          value={pendingOrders.toLocaleString("en-IN")}
          detail="Orders that still need capture, retry, or follow-up."
          icon={CreditCard}
          tone={pendingOrders > 0 ? "rose" : "accent"}
        />
        <MetricCard
          label="Upcoming Events"
          value={activeEvents.toLocaleString("en-IN")}
          detail="Active event inventory still ahead on the calendar."
          icon={CalendarDays}
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.75fr)]">
        <AdminSalesChart
          data={series}
          totalRevenue={Math.round(totalRevenue / 100)}
          totalTickets={paidTickets}
          revenueDelta={revenueDelta}
        />

        <div className="rounded-[24px] border border-white/10 bg-[#07100e]/88 p-5 shadow-[0_24px_90px_rgba(0,0,0,0.38)]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-[16px] border border-[rgba(var(--accent-rgb),0.28)] bg-[rgba(var(--accent-rgb),0.10)] text-[var(--accent)]">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/42">Queue</div>
              <h3 className="font-mono text-xl text-white">Today&apos;s focus</h3>
            </div>
          </div>

          <div className="mt-5 divide-y divide-white/10">
            {[
              { label: "New inquiries", value: inquiries, icon: Inbox },
              { label: "New registrations", value: registrations, icon: UserPlus },
              { label: "Event leads", value: bookingLeads, icon: UsersRound },
              { label: "Pending payments", value: pendingOrders, icon: CreditCard },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                    <span className="truncate text-sm font-semibold text-white/72">{item.label}</span>
                  </div>
                  <span className="font-mono text-lg text-white">{item.value}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="rounded-[24px] border border-white/10 bg-[#07100e]/88 p-5 shadow-[0_24px_90px_rgba(0,0,0,0.38)]">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--accent)]">
              Recent Paid Tickets
            </div>
            <h3 className="mt-2 font-mono text-2xl text-white">Latest confirmed bookings</h3>
          </div>
          <div className="text-sm font-semibold text-white/45">{recentPaidBookings.length} shown</div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead className="text-left text-[10px] font-bold uppercase tracking-[0.18em] text-white/38">
              <tr>
                <th className="border-b border-white/10 pb-3">Ref</th>
                <th className="border-b border-white/10 pb-3">Buyer</th>
                <th className="border-b border-white/10 pb-3">Event</th>
                <th className="border-b border-white/10 pb-3">Ticket</th>
                <th className="border-b border-white/10 pb-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-white/70">
              {recentPaidBookings.map((booking) => (
                <tr key={booking.id} className="align-top">
                  <td className="py-4 pr-4 font-mono text-xs text-white/46">{booking.bookingRefId}</td>
                  <td className="py-4 pr-4">
                    <div className="font-semibold text-white">{booking.userName}</div>
                    <div className="mt-1 text-xs text-white/46">{booking.email}</div>
                  </td>
                  <td className="py-4 pr-4 text-white/72">{booking.event?.title ?? "Unknown event"}</td>
                  <td className="py-4 pr-4">
                    <div className="text-white/72">{booking.ticketType?.name ?? "Ticket"}</div>
                    <div className="mt-1 text-xs text-white/46">x{booking.quantity} / {booking.zoneName}</div>
                  </td>
                  <td className="py-4 text-right font-mono text-white">{formatINRFromPaise(booking.amount)}</td>
                </tr>
              ))}
              {recentPaidBookings.length === 0 ? (
                <tr>
                  <td className="py-8 text-white/52" colSpan={5}>
                    No paid ticket bookings yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

