import { Eye, EyeOff, MapPin, Plus, Save, Trash2, Trophy, UserRound } from "lucide-react";

import {
  AdminPageIntro,
  EmptyPanel,
  Field,
  MetricCard,
  StatusPill,
  adminInputClass,
  adminTextareaClass,
} from "@/components/admin/AdminPrimitives";
import { createDriverAction, removeDriverAction, updateDriverAction } from "@/server/actions/admin";
import { getDriverProfiles } from "@/server/adminMeta";
import { requireAdmin } from "@/server/auth/requireAdmin";

export const dynamic = "force-dynamic";

function DriverAvatar({ name, avatarUrl }: { name: string; avatarUrl: string | null }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "DX";

  return (
    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[rgba(var(--accent-rgb),0.32)] bg-[rgba(var(--accent-rgb),0.12)] font-mono text-lg text-white">
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatarUrl} alt={name} className="h-full w-full object-cover" />
      ) : (
        initials
      )}
    </div>
  );
}

function DriverFormFields({ driver }: { driver?: {
  name: string;
  handle: string | null;
  city: string | null;
  team: string | null;
  kartNo: string | null;
  category: string | null;
  experience: string | null;
  podiums: number;
  avatarUrl: string | null;
  bio: string | null;
  isActive: boolean;
} }) {
  return (
    <>
      <Field label="Driver name">
        <input name="name" required defaultValue={driver?.name ?? ""} className={adminInputClass} placeholder="Aarav Mehta" />
      </Field>
      <Field label="Handle">
        <input name="handle" defaultValue={driver?.handle ?? ""} className={adminInputClass} placeholder="@apex-aarav" />
      </Field>
      <Field label="Kart no">
        <input name="kartNo" defaultValue={driver?.kartNo ?? ""} className={adminInputClass} placeholder="DX-07" />
      </Field>
      <Field label="Category">
        <input name="category" defaultValue={driver?.category ?? ""} className={adminInputClass} placeholder="Pro-Am" />
      </Field>
      <Field label="Team">
        <input name="team" defaultValue={driver?.team ?? ""} className={adminInputClass} placeholder="Velocity Racing" />
      </Field>
      <Field label="City">
        <input name="city" defaultValue={driver?.city ?? ""} className={adminInputClass} placeholder="Mumbai" />
      </Field>
      <Field label="Experience">
        <input name="experience" defaultValue={driver?.experience ?? ""} className={adminInputClass} placeholder="3 seasons" />
      </Field>
      <Field label="Podiums">
        <input name="podiums" type="number" min="0" defaultValue={driver?.podiums ?? 0} className={adminInputClass} />
      </Field>
      <div className="md:col-span-2">
        <Field label="Photo URL">
          <input name="avatarUrl" defaultValue={driver?.avatarUrl ?? ""} className={adminInputClass} placeholder="/media/uploads/driver.jpg" />
        </Field>
      </div>
      <div className="md:col-span-2">
        <Field label="Website bio">
          <textarea name="bio" defaultValue={driver?.bio ?? ""} className={adminTextareaClass} placeholder="Short racing profile shown on driver cards." />
        </Field>
      </div>
      <label className="flex h-11 items-center gap-3 rounded-xl border border-white/10 bg-black/25 px-3 text-sm text-white/70 md:col-span-2">
        <input name="isActive" type="checkbox" defaultChecked={driver?.isActive ?? true} className="h-4 w-4 accent-[var(--accent)]" />
        Show this driver on public surfaces
      </label>
    </>
  );
}

export default async function AdminDriversPage() {
  await requireAdmin();

  const drivers = await getDriverProfiles();

  const activeDrivers = drivers.filter((driver) => driver.isActive).length;
  const podiums = drivers.reduce((sum, driver) => sum + driver.podiums, 0);
  const teams = new Set(drivers.map((driver) => driver.team).filter(Boolean)).size;

  return (
    <div className="space-y-6">
      <AdminPageIntro
        eyebrow="Roster"
        title="Drivers Control"
        description="Add driver profiles, maintain roster details, remove outdated entries, and preview the card before it appears on the website."
      >
        <div className="grid min-w-[420px] grid-cols-4 gap-3">
          <MetricCard label="Drivers" value={drivers.length} />
          <MetricCard label="Active" value={activeDrivers} tone="success" />
          <MetricCard label="Teams" value={teams} tone="accent" />
          <MetricCard label="Podiums" value={podiums} />
        </div>
      </AdminPageIntro>

      <form action={createDriverAction} className="rounded-[24px] border border-[rgba(var(--accent-rgb),0.22)] bg-[rgba(var(--accent-rgb),0.05)] p-5">
        <div className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-white">
          <Plus className="h-4 w-4 text-[var(--accent)]" /> Add Driver
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <DriverFormFields />
        </div>
        <button type="submit" className="mt-4 inline-flex h-11 items-center gap-2 rounded-full border border-[rgba(var(--accent-rgb),0.35)] bg-[rgba(var(--accent-rgb),0.14)] px-5 text-sm font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[rgba(var(--accent-rgb),0.22)]">
          <Plus className="h-4 w-4" /> Create Driver
        </button>
      </form>

      <div className="grid gap-4">
        {drivers.map((driver) => (
          <section key={driver.id} className="grid gap-5 rounded-[24px] border border-white/10 bg-black/28 p-5 xl:grid-cols-[360px_minmax(0,1fr)]">
            <div className="rounded-[22px] border border-white/10 bg-white/[0.035] p-4">
              <div className="mb-4 flex items-center justify-between gap-3">
                <StatusPill status={driver.isActive ? "ACTIVE" : "HIDDEN"} />
                {driver.isActive ? <Eye className="h-4 w-4 text-[var(--accent)]" /> : <EyeOff className="h-4 w-4 text-white/38" />}
              </div>
              <div className="flex items-start gap-4">
                <DriverAvatar name={driver.name} avatarUrl={driver.avatarUrl} />
                <div className="min-w-0">
                  <div className="font-mono text-xl leading-tight text-white">{driver.name}</div>
                  <div className="mt-1 text-sm text-white/48">{driver.handle || "No handle"}</div>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-black/26 p-3">
                  <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/38">Kart</div>
                  <div className="mt-1 font-mono text-white">{driver.kartNo || "TBD"}</div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/26 p-3">
                  <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/38">Podiums</div>
                  <div className="mt-1 inline-flex items-center gap-2 font-mono text-white"><Trophy className="h-4 w-4 text-[var(--gold)]" />{driver.podiums}</div>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/55">
                {driver.category ? <span className="rounded-full border border-white/10 bg-black/28 px-3 py-1">{driver.category}</span> : null}
                {driver.team ? <span className="rounded-full border border-white/10 bg-black/28 px-3 py-1">{driver.team}</span> : null}
                {driver.city ? <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/28 px-3 py-1"><MapPin className="h-3 w-3" />{driver.city}</span> : null}
              </div>
              <div className="mt-5 rounded-2xl border border-dashed border-white/12 bg-black/18 p-4">
                <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                  <UserRound className="h-4 w-4" /> Website Preview
                </div>
                <p className="text-sm leading-6 text-white/60">{driver.bio || "Add a short bio so the public driver card feels complete."}</p>
              </div>
            </div>

            <div>
              <form action={updateDriverAction} className="grid gap-4 md:grid-cols-2">
                <input type="hidden" name="id" value={driver.id} />
                <DriverFormFields driver={driver} />
                <div className="flex flex-wrap gap-3 md:col-span-2">
                  <button type="submit" className="inline-flex h-11 items-center gap-2 rounded-full border border-[rgba(var(--accent-rgb),0.35)] bg-[rgba(var(--accent-rgb),0.14)] px-5 text-sm font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[rgba(var(--accent-rgb),0.22)]">
                    <Save className="h-4 w-4" /> Save Driver
                  </button>
                </div>
              </form>
              <form action={removeDriverAction} className="mt-3">
                <input type="hidden" name="id" value={driver.id} />
                <button type="submit" className="inline-flex h-10 items-center gap-2 rounded-full border border-red-400/25 bg-red-500/10 px-4 text-xs font-bold uppercase tracking-[0.12em] text-red-100 transition hover:bg-red-500/18">
                  <Trash2 className="h-4 w-4" /> Remove Driver
                </button>
              </form>
            </div>
          </section>
        ))}
      </div>

      {drivers.length === 0 ? (
        <EmptyPanel title="No drivers yet" detail="Create the first profile above. Driver cards will be ready for preview as soon as they are saved." />
      ) : null}
    </div>
  );
}
