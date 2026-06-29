import { BadgeCheck, CreditCard, Fingerprint, TimerReset } from "lucide-react";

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

export const dynamic = "force-dynamic";

function readMetadataValue(metadata: unknown, keys: string[]) {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return null;
  const record = metadata as Record<string, unknown>;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }
  return null;
}

export default async function AdminPaymentsPage() {
  await requireAdmin();

  const orders = await prisma.paymentOrder.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      transactions: { orderBy: { createdAt: "desc" }, take: 2 },
      bookings: { select: { bookingRefId: true, userName: true, event: { select: { title: true } } }, take: 2 },
    },
  });

  const successful = orders.filter((order) => order.status === "SUCCESS");
  const pending = orders.filter((order) => order.status === "PENDING");
  const failed = orders.filter((order) => order.status === "FAILED" || order.status === "CANCELLED" || order.status === "EXPIRED");
  const revenue = successful.reduce((sum, order) => sum + order.amountPaise, 0);

  return (
    <div className="space-y-6">
      <AdminPageIntro
        eyebrow="Razorpay"
        title="Payments Ledger"
        description="Verify orders, payment IDs, UTR-style references, captures, failures, and customer context without opening separate tools."
      >
        <div className="grid min-w-[360px] grid-cols-3 gap-3">
          <MetricCard label="Captured" value={successful.length} tone="success" />
          <MetricCard label="Pending" value={pending.length} tone="warn" />
          <MetricCard label="Revenue" value={formatINR(revenue)} tone="accent" />
        </div>
      </AdminPageIntro>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-[22px] border border-white/10 bg-white/[0.035] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/46">
            <CreditCard className="h-4 w-4 text-[var(--accent)]" /> Total orders
          </div>
          <div className="mt-3 font-mono text-2xl text-white">{orders.length}</div>
        </div>
        <div className="rounded-[22px] border border-white/10 bg-white/[0.035] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/46">
            <TimerReset className="h-4 w-4 text-amber-200" /> Needs follow-up
          </div>
          <div className="mt-3 font-mono text-2xl text-white">{pending.length + failed.length}</div>
        </div>
        <div className="rounded-[22px] border border-white/10 bg-white/[0.035] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/46">
            <BadgeCheck className="h-4 w-4 text-emerald-200" /> Verified txns
          </div>
          <div className="mt-3 font-mono text-2xl text-white">{orders.reduce((sum, order) => sum + order.transactions.filter((txn) => txn.verifiedAt).length, 0)}</div>
        </div>
      </div>

      <AdminTableShell>
        <table className="w-full min-w-[1040px] table-fixed border-collapse">
          <thead className="bg-white/[0.045] text-left text-xs font-bold uppercase tracking-[0.18em] text-white/50">
            <tr>
              <th className="w-[140px] p-4">Created</th>
              <th className="w-[230px] p-4">Customer / Purpose</th>
              <th className="w-[105px] p-4">Amount</th>
              <th className="w-[120px] p-4">Status</th>
              <th className="w-[230px] p-4">Security ref</th>
              <th className="w-[130px] p-4">Provider</th>
              <th className="w-[190px] p-4">Booking link</th>
            </tr>
          </thead>
          <tbody className="text-sm text-white/74">
            {orders.map((order) => {
              const latestTxn = order.transactions[0];
              const utrRef = readMetadataValue(order.metadata, ["utr", "utr_no", "utrNumber", "upi_transaction_id", "bank_reference_id", "razorpay_payment_id"]);
              const securityRef = latestTxn?.providerPaymentId ?? utrRef ?? order.providerOrderId ?? order.id;
              const securityLabel = latestTxn?.providerPaymentId ? "Payment ID" : utrRef ? "UTR / Ref" : order.providerOrderId ? "Order ID" : "Internal ID";
              const booking = order.bookings[0];

              return (
                <tr key={order.id} className="border-t border-white/10 align-top transition hover:bg-white/[0.025]">
                  <td className="p-4 whitespace-nowrap text-white/55">{formatDateTime(order.createdAt)}</td>
                  <td className="p-4">
                    <div className="font-semibold text-white">{order.customerName || booking?.userName || "Guest"}</div>
                    <div className="mt-1 text-xs text-white/58">{order.customerEmail || "No email"}</div>
                    <div className="mt-3 max-w-[360px] text-white/70">{order.purpose}</div>
                  </td>
                  <td className="p-4 font-mono text-white">{formatINR(order.amountPaise)}</td>
                  <td className="p-4">
                    <div className="flex flex-col gap-2">
                      <StatusPill status={order.status} />
                      {latestTxn ? <StatusPill status={latestTxn.status} /> : null}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex max-w-[300px] items-start gap-2 rounded-2xl border border-white/10 bg-black/25 p-3">
                      <Fingerprint className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/38">{securityLabel}</div>
                        <div className="mt-1 break-all font-mono text-xs leading-5 text-white" title={securityRef}>{securityRef}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-white/64">
                    <div>{order.provider ?? "-"}</div>
                    <div className="mt-1 font-mono text-xs text-white/38">{latestTxn?.verifiedAt ? "Verified " + formatDateTime(latestTxn.verifiedAt) : "Not verified"}</div>
                  </td>
                  <td className="p-4">
                    {booking ? (
                      <div className="max-w-[180px]">
                        <div className="break-all font-mono text-xs font-bold leading-5 text-white/82" title={booking.bookingRefId}>{booking.bookingRefId}</div>
                        <div className="mt-1 whitespace-normal break-words text-xs leading-5 text-white/42">{booking.event.title}</div>
                      </div>
                    ) : (
                      <span className="text-white/35">-</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </AdminTableShell>

      {orders.length === 0 ? (
        <EmptyPanel title="No payment orders yet" detail="Orders will appear here once checkout creates a Razorpay payment session." />
      ) : null}
    </div>
  );
}
