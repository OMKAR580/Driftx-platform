import { Building2, Inbox, MessageSquare, Save } from "lucide-react";

import {
  AdminPageIntro,
  AdminTableShell,
  EmptyPanel,
  MetricCard,
  StatusPill,
  formatDateTime,
} from "@/components/admin/AdminPrimitives";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/auth/requireAdmin";
import { updateInquiryStatusAction } from "@/server/actions/admin";

export const dynamic = "force-dynamic";

const statuses = ["NEW", "CONTACTED", "QUALIFIED", "CLOSED", "SPAM"] as const;

export default async function AdminInquiriesPage() {
  await requireAdmin();

  const items = await prisma.inquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const newCount = items.filter((item) => item.status === "NEW").length;
  const qualifiedCount = items.filter((item) => item.status === "QUALIFIED").length;
  const closedCount = items.filter((item) => item.status === "CLOSED").length;

  return (
    <div className="space-y-6">
      <AdminPageIntro
        eyebrow="Inbox"
        title="Inquiries Desk"
        description="Read inbound messages, spot intent quickly, and move each lead through a clear follow-up pipeline."
      >
        <div className="grid min-w-[360px] grid-cols-3 gap-3">
          <MetricCard label="New" value={newCount} tone="warn" />
          <MetricCard label="Qualified" value={qualifiedCount} tone="success" />
          <MetricCard label="Closed" value={closedCount} tone="accent" />
        </div>
      </AdminPageIntro>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-[22px] border border-white/10 bg-white/[0.035] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/46">
            <Inbox className="h-4 w-4 text-[var(--accent)]" /> Total inquiries
          </div>
          <div className="mt-3 font-mono text-2xl text-white">{items.length}</div>
        </div>
        <div className="rounded-[22px] border border-white/10 bg-white/[0.035] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/46">
            <Building2 className="h-4 w-4 text-[var(--gold)]" /> Organizations
          </div>
          <div className="mt-3 font-mono text-2xl text-white">{new Set(items.map((item) => item.organization).filter(Boolean)).size}</div>
        </div>
        <div className="rounded-[22px] border border-white/10 bg-white/[0.035] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/46">
            <MessageSquare className="h-4 w-4 text-white/65" /> Proposal requests
          </div>
          <div className="mt-3 font-mono text-2xl text-white">{items.filter((item) => item.type === "PROPOSAL" || item.type === "SPONSOR").length}</div>
        </div>
      </div>

      <AdminTableShell>
        <table className="w-full min-w-[1080px] border-collapse">
          <thead className="bg-white/[0.045] text-left text-xs font-bold uppercase tracking-[0.18em] text-white/50">
            <tr>
              <th className="p-4">Lead</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Context</th>
              <th className="p-4">Message</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="text-sm text-white/74">
            {items.map((item) => (
              <tr key={item.id} className="border-t border-white/10 align-top transition hover:bg-white/[0.025]">
                <td className="p-4 whitespace-nowrap">
                  <StatusPill status={item.type} />
                  <div className="mt-3 text-xs text-white/48">{formatDateTime(item.createdAt)}</div>
                </td>
                <td className="p-4">
                  <div className="font-semibold text-white">{item.name}</div>
                  <div className="mt-1 text-xs text-white/58">{item.email}</div>
                  {item.phone ? <div className="mt-1 text-xs text-white/42">{item.phone}</div> : null}
                </td>
                <td className="p-4">
                  <div className="font-semibold text-white/82">{item.organization ?? "Independent"}</div>
                  <div className="mt-1 text-xs text-white/48">{item.city ?? "City not shared"}</div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-white/48">
                    {item.eventType ? <span className="rounded-full border border-white/10 bg-black/25 px-3 py-1">{item.eventType}</span> : null}
                    {item.audienceSize ? <span className="rounded-full border border-white/10 bg-black/25 px-3 py-1">{item.audienceSize.toLocaleString("en-IN")} people</span> : null}
                  </div>
                </td>
                <td className="p-4">
                  <div className="max-w-[440px] whitespace-pre-wrap rounded-2xl border border-white/10 bg-black/20 p-3 text-white/68">
                    {item.message}
                  </div>
                </td>
                <td className="p-4">
                  <form action={updateInquiryStatusAction} className="flex flex-col gap-2">
                    <input type="hidden" name="id" value={item.id} />
                    <StatusPill status={item.status} />
                    <div className="flex items-center gap-2">
                      <select
                        name="status"
                        defaultValue={item.status}
                        className="h-10 rounded-xl border border-white/12 bg-black/40 px-3 text-sm text-white outline-none"
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                      <button className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-3 text-sm font-semibold text-white/80 transition hover:bg-white/[0.07]">
                        <Save className="h-4 w-4" /> Save
                      </button>
                    </div>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminTableShell>

      {items.length === 0 ? (
        <EmptyPanel title="No inquiries yet" detail="Contact and proposal requests will collect here for follow-up." />
      ) : null}
    </div>
  );
}
