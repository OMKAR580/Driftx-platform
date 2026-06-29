import { cn } from "@/lib/cn";

export const adminInputClass =
  "h-11 w-full rounded-xl border border-white/10 bg-black/35 px-3 text-sm text-white outline-none transition placeholder:text-white/28 focus:border-[rgba(var(--accent-rgb),0.55)] focus:bg-black/50";

export const adminTextareaClass =
  "min-h-24 w-full rounded-xl border border-white/10 bg-black/35 px-3 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-white/28 focus:border-[rgba(var(--accent-rgb),0.55)] focus:bg-black/50";

export const adminLabelClass = "text-[10px] font-bold uppercase tracking-[0.16em] text-white/48";

export function formatINR(paise: number) {
  return "Rs " + (paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

export function formatDateTime(date: Date) {
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AdminPageIntro({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        {eyebrow ? (
          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--accent)]">
            {eyebrow}
          </div>
        ) : null}
        <h1 className="mt-1 font-mono text-2xl leading-tight text-white sm:text-3xl">{title}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-white/62">{description}</p>
      </div>
      {children ? <div className="shrink-0">{children}</div> : null}
    </div>
  );
}

export function MetricCard({
  label,
  value,
  detail,
  tone = "default",
}: {
  label: string;
  value: React.ReactNode;
  detail?: React.ReactNode;
  tone?: "default" | "accent" | "warn" | "success";
}) {
  return (
    <div
      className={cn(
        "rounded-[20px] border bg-white/[0.035] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]",
        tone === "accent" && "border-[rgba(var(--accent-rgb),0.26)] bg-[rgba(var(--accent-rgb),0.06)]",
        tone === "success" && "border-emerald-400/20 bg-emerald-400/10",
        tone === "warn" && "border-amber-400/20 bg-amber-400/10",
        tone === "default" && "border-white/10",
      )}
    >
      <div className={adminLabelClass}>{label}</div>
      <div className="mt-2 font-mono text-2xl leading-none text-white">{value}</div>
      {detail ? <div className="mt-2 text-xs leading-5 text-white/48">{detail}</div> : null}
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const normalized = status.toUpperCase();
  const tone =
    normalized === "SUCCESS" || normalized === "CONFIRMED" || normalized === "CLOSED" || normalized === "QUALIFIED" || normalized === "ACTIVE"
      ? "success"
      : normalized === "FAILED" || normalized === "CANCELLED" || normalized === "SPAM" || normalized === "HIDDEN"
        ? "danger"
        : normalized === "PENDING" || normalized === "NEW" || normalized === "INITIATED"
          ? "warn"
          : "default";

  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em]",
        tone === "success" && "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
        tone === "danger" && "border-red-400/20 bg-red-500/10 text-red-100",
        tone === "warn" && "border-amber-400/20 bg-amber-400/10 text-amber-100",
        tone === "default" && "border-white/10 bg-white/[0.04] text-white/62",
      )}
    >
      {normalized}
    </span>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="space-y-2">
      <div className={adminLabelClass}>{label}</div>
      {children}
    </label>
  );
}

export function AdminTableShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-[22px] border border-white/10 bg-black/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
      {children}
    </div>
  );
}

export function EmptyPanel({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-[22px] border border-dashed border-white/12 bg-white/[0.025] p-8 text-center">
      <div className="font-mono text-lg text-white">{title}</div>
      <div className="mt-2 text-sm text-white/50">{detail}</div>
    </div>
  );
}
