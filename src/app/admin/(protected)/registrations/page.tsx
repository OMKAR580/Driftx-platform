import Link from "next/link";
import { ExternalLink, GraduationCap, Save, UserPlus, UsersRound } from "lucide-react";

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
import { updateRegistrationStatusAction } from "@/server/actions/admin";

export const dynamic = "force-dynamic";

const statuses = ["NEW", "CONTACTED", "QUALIFIED", "CLOSED", "SPAM"] as const;

export default async function AdminRegistrationsPage() {
  await requireAdmin();

  const items = await prisma.registration.findMany({
    orderBy: { createdAt: "desc" },
    include: { event: { select: { title: true, slug: true } } },
    take: 100,
  });

  const newCount = items.filter((item) => item.status === "NEW").length;
  const contactedCount = items.filter((item) => item.status === "CONTACTED").length;
  const qualifiedCount = items.filter((item) => item.status === "QUALIFIED").length;
  const colleges = new Set(items.map((item) => item.college).filter(Boolean)).size;

  return (
    <div className="space-y-6">
      <AdminPageIntro
        eyebrow="Signups"
        title="Registrations Pipeline"
        description="Manage public interest signups with enough context to understand who they are, what they want, and where to follow up."
      >
        <div className="grid min-w-[360px] grid-cols-3 gap-3">
          <MetricCard label="New" value={newCount} tone="warn" />
          <MetricCard label="Contacted" value={contactedCount} />
          <MetricCard label="Qualified" value={qualifiedCount} tone="success" />
        </div>
      </AdminPageIntro>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-[22px] border border-white/10 bg-white/[0.035] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/46">
            <UserPlus className="h-4 w-4 text-[var(--accent)]" /> Total signups
          </div>
          <div className="mt-3 font-mono text-2xl text-white">{items.length}</div>
        </div>
        <div className="rounded-[22px] border border-white/10 bg-white/[0.035] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/46">
            <GraduationCap className="h-4 w-4 text-[var(--gold)]" /> Colleges
          </div>
          <div className="mt-3 font-mono text-2xl text-white">{colleges}</div>
        </div>
        <div className="rounded-[22px] border border-white/10 bg-white/[0.035] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/46">
            <UsersRound className="h-4 w-4 text-white/65" /> Cities
          </div>
          <div className="mt-3 font-mono text-2xl text-white">{new Set(items.map((item) => item.city).filter(Boolean)).size}</div>
        </div>
      </div>

      <AdminTableShell>
        <table className="w-full min-w-[1080px] border-collapse">
          <thead className="bg-white/[0.045] text-left text-xs font-bold uppercase tracking-[0.18em] text-white/50">
            <tr>
              <th className="p-4">Created</th>
              <th className="p-4">Person</th>
              <th className="p-4">College / City</th>
              <th className="p-4">Event interest</th>
              <th className="p-4">Note</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="text-sm text-white/74">
            {items.map((item) => {
              const eventTitle = item.event?.title ?? item.selectedEvent ?? "General interest";
              return (
                <tr key={item.id} className="border-t border-white/10 align-top transition hover:bg-white/[0.025]">
                  <td className="p-4 whitespace-nowrap text-white/55">{formatDateTime(item.createdAt)}</td>
                  <td className="p-4">
                    <div className="font-semibold text-white">{item.name}</div>
                    <div className="mt-1 text-xs text-white/58">{item.email}</div>
                    <div className="mt-1 text-xs text-white/42">{item.phone}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-semibold text-white/82">{item.college ?? "Not shared"}</div>
                    <div className="mt-1 text-xs text-white/48">{item.city ?? "City not shared"}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-semibold text-white">{eventTitle}</div>
                    {item.event?.slug ? (
                      <Link href={`/events/${item.event.slug}`} target="_blank" className="mt-3 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent)] hover:text-white">
                        <ExternalLink className="h-3.5 w-3.5" /> Preview event
                      </Link>
                    ) : null}
                  </td>
                  <td className="p-4">
                    <div className="max-w-[380px] whitespace-pre-wrap rounded-2xl border border-white/10 bg-black/20 p-3 text-white/64">
                      {item.note ?? "-"}
                    </div>
                  </td>
                  <td className="p-4">
                    <form action={updateRegistrationStatusAction} className="flex flex-col gap-2">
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
              );
            })}
          </tbody>
        </table>
      </AdminTableShell>

      {items.length === 0 ? (
        <EmptyPanel title="No registrations yet" detail="Public signup forms will feed this pipeline as soon as visitors submit interest." />
      ) : null}
    </div>
  );
}
