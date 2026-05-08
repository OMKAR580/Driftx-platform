import { prisma } from "@/server/db";
import { cookies } from "next/headers";

import { requireAdmin } from "@/server/auth/requireAdmin";
import { updateInquiryStatusAction } from "@/server/actions/admin";

export const dynamic = 'force-dynamic';


const statuses = ["NEW", "CONTACTED", "QUALIFIED", "CLOSED", "SPAM"] as const;

export default async function AdminInquiriesPage() {
  await requireAdmin();

  const items = await prisma.inquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <div className="mb-5">
        <h1 className="font-mono text-2xl tracking-tight text-white">Inquiries</h1>
        <p className="mt-2 text-sm text-white/65">
          Latest inbound leads. Update status to keep the pipeline clean.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full min-w-[900px] border-collapse">
          <thead className="bg-white/[0.04] text-left text-xs font-semibold tracking-[0.18em] text-white/55">
            <tr>
              <th className="p-3">Created</th>
              <th className="p-3">Type</th>
              <th className="p-3">Contact</th>
              <th className="p-3">Org / City</th>
              <th className="p-3">Message</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="text-sm text-white/75">
            {items.map((it) => (
              <tr key={it.id} className="border-t border-white/10 align-top">
                <td className="p-3 whitespace-nowrap text-white/55">
                  {it.createdAt.toLocaleString("en-IN")}
                </td>
                <td className="p-3 font-mono text-white/70">{it.type}</td>
                <td className="p-3">
                  <div className="text-white">{it.name}</div>
                  <div className="text-white/65">{it.email}</div>
                  {it.phone ? <div className="text-white/55">{it.phone}</div> : null}
                </td>
                <td className="p-3">
                  <div className="text-white/80">{it.organization ?? "—"}</div>
                  <div className="text-white/55">{it.city ?? "—"}</div>
                </td>
                <td className="p-3">
                  <div className="max-w-[420px] whitespace-pre-wrap text-white/70">
                    {it.message}
                  </div>
                </td>
                <td className="p-3">
                  <form action={updateInquiryStatusAction} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={it.id} />
                    <select
                      name="status"
                      defaultValue={it.status}
                      className="h-10 rounded-xl border border-white/12 bg-black/40 px-3 text-sm text-white outline-none"
                    >
                      {statuses.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <button className="h-10 rounded-xl border border-white/12 bg-white/[0.04] px-3 text-sm text-white/80 transition hover:bg-white/[0.07]">
                      Save
                    </button>
                  </form>
                </td>
              </tr>
            ))}
            {items.length === 0 ? (
              <tr>
                <td className="p-6 text-white/55" colSpan={6}>
                  No inquiries yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

