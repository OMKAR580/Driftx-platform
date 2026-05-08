import { prisma } from "@/server/db";
import { cookies } from "next/headers";

import { requireAdmin } from "@/server/auth/requireAdmin";

export const dynamic = 'force-dynamic';


function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <div className="text-xs font-semibold tracking-[0.22em] text-white/55">
        {label}
      </div>
      <div className="mt-2 font-mono text-2xl text-white">{value}</div>
    </div>
  );
}

export default async function AdminOverview() {
  await requireAdmin();

  const [inquiries, registrations, bookings, pendingOrders] = await Promise.all([
    prisma.inquiry.count({ where: { status: "NEW" } }),
    prisma.registration.count({ where: { status: "NEW" } }),
    prisma.bookingLead.count({ where: { status: "NEW" } }),
    prisma.paymentOrder.count({ where: { status: "PENDING" } }),
  ]);

  return (
    <div>
      <div className="mb-5">
        <h1 className="font-mono text-2xl tracking-tight text-white">
          Control Room
        </h1>
        <p className="mt-2 text-sm leading-6 text-white/65">
          Triage leads fast. Keep the pipeline clean. Stay sponsor-ready.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="NEW INQUIRIES" value={String(inquiries)} />
        <StatCard label="NEW REGISTRATIONS" value={String(registrations)} />
        <StatCard label="NEW BOOKINGS" value={String(bookings)} />
        <StatCard label="PENDING ORDERS" value={String(pendingOrders)} />
      </div>
    </div>
  );
}

