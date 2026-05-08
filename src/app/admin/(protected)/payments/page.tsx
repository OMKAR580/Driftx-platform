import { prisma } from "@/server/db";
import { cookies } from "next/headers";

import { requireAdmin } from "@/server/auth/requireAdmin";

export const dynamic = 'force-dynamic';


export default async function AdminPaymentsPage() {
  await requireAdmin();

  const orders = await prisma.paymentOrder.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { transactions: { orderBy: { createdAt: "desc" }, take: 1 } },
  });

  return (
    <div>
      <div className="mb-5">
        <h1 className="font-mono text-2xl tracking-tight text-white">Payments</h1>
        <p className="mt-2 text-sm text-white/65">
          Payment-ready architecture is scaffolded. Integrate your gateway (e.g. Razorpay) into the server-side verification layer.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full min-w-[980px] border-collapse">
          <thead className="bg-white/[0.04] text-left text-xs font-semibold tracking-[0.18em] text-white/55">
            <tr>
              <th className="p-3">Created</th>
              <th className="p-3">Purpose</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Status</th>
              <th className="p-3">Provider</th>
              <th className="p-3">Last txn</th>
            </tr>
          </thead>
          <tbody className="text-sm text-white/75">
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-white/10 align-top">
                <td className="p-3 whitespace-nowrap text-white/55">
                  {o.createdAt.toLocaleString("en-IN")}
                </td>
                <td className="p-3 text-white/80">{o.purpose}</td>
                <td className="p-3 font-mono text-white/80">
                  ₹{(o.amountPaise / 100).toFixed(2)}
                </td>
                <td className="p-3 font-mono text-white/70">{o.status}</td>
                <td className="p-3 text-white/65">{o.provider ?? "—"}</td>
                <td className="p-3 text-white/65">
                  {o.transactions[0]?.status ?? "—"}
                </td>
              </tr>
            ))}
            {orders.length === 0 ? (
              <tr>
                <td className="p-6 text-white/55" colSpan={6}>
                  No payment orders yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

