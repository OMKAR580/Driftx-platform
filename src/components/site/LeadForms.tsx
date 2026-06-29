"use client";

import { useActionState, useMemo, useState } from "react";

import { Button } from "@/components/ui/Button";
import {
  createBookingAction,
  createInquiryAction,
  createRegistrationAction,
} from "@/server/actions/leads";
import { cn } from "@/lib/cn";

type Tab = "register" | "book" | "inquiry";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold tracking-[0.14em] text-[var(--fg-1)]">
        {label}
      </label>
      {children}
    </div>
  );
}

const input =
  "h-12 w-full rounded-xl border border-[var(--stroke)] bg-[var(--glass)] px-4 text-sm text-[var(--fg-0)] outline-none placeholder:text-[var(--fg-1)] focus:border-[var(--accent)] focus:bg-[var(--card-strong)]";
const textarea =
  "min-h-[120px] w-full resize-none rounded-xl border border-[var(--stroke)] bg-[var(--glass)] px-4 py-3 text-sm text-[var(--fg-0)] outline-none placeholder:text-[var(--fg-1)] focus:border-[var(--accent)] focus:bg-[var(--card-strong)]";

export function LeadForms() {
  const [tab, setTab] = useState<Tab>("register");

  const [regState, regAction, regPending] = useActionState(
    createRegistrationAction,
    null,
  );
  const [bookState, bookAction, bookPending] = useActionState(
    createBookingAction,
    null,
  );
  const [inqState, inqAction, inqPending] = useActionState(createInquiryAction, null);

  const state = useMemo(() => {
    if (tab === "register") return regState;
    if (tab === "book") return bookState;
    return inqState;
  }, [tab, regState, bookState, inqState]);

  const pending = tab === "register" ? regPending : tab === "book" ? bookPending : inqPending;

  return (
    <div className="dx-hover-card rounded-[26px] border border-[var(--stroke)] bg-[var(--card)] p-5 shadow-[var(--shadow-soft)] backdrop-blur">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["register", "Register Interest"],
            ["book", "Book an Event"],
            ["inquiry", "Sponsor / Inquiry"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm transition",
              tab === id
                ? "border-[var(--stroke-strong)] bg-[var(--glass)] text-[var(--fg-0)]"
                : "border-[var(--stroke)] bg-transparent text-[var(--fg-1)] hover:border-[var(--stroke-strong)] hover:bg-[var(--glass)] hover:text-[var(--fg-0)]",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {state?.ok ? (
          <div aria-live="polite" className="rounded-2xl border border-[rgba(var(--accent-rgb),0.20)] bg-[rgba(var(--accent-rgb),0.06)] px-4 py-4 text-sm text-[var(--fg-0)]">
            Locked. We have received your details. Our team will reach out shortly.
          </div>
        ) : null}
        {state && !state.ok ? (
          <div aria-live="polite" className="mt-3 rounded-2xl border border-[rgba(var(--accent-rgb),0.40)] bg-[rgba(var(--accent-rgb),0.15)] px-4 py-4 text-sm text-[rgba(255,200,200,0.95)]">
            {state.error}
          </div>
        ) : null}
      </div>

      {tab === "register" ? (
        <form action={regAction} aria-busy={pending} className="mt-5 grid gap-4 sm:grid-cols-2">
          <fieldset disabled={pending} className="contents">
          <input className="hidden" name="website" tabIndex={-1} autoComplete="off" />
          <Field label="Name">
            <input suppressHydrationWarning name="name" required className={input} placeholder="Your full name" />
          </Field>
          <Field label="Phone">
            <input name="phone" required className={input} placeholder="+91..." />
          </Field>
          <Field label="Email">
            <input suppressHydrationWarning name="email" type="email" required className={input} placeholder="you@college.edu" />
          </Field>
          <Field label="College">
            <input name="college" className={input} placeholder="College / organization" />
          </Field>
          <Field label="City">
            <input suppressHydrationWarning name="city" className={input} placeholder="City" />
          </Field>
          <Field label="Selected event (optional)">
            <input suppressHydrationWarning name="selectedEvent" className={input} placeholder="Fest / date window / campus" />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Note (optional)">
              <textarea name="note" className={textarea} placeholder="Anything we should know?" />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" size="lg" className="w-full" disabled={pending}>
              {pending ? "Sending..." : "Register Interest"}
            </Button>
          </div>
          </fieldset>
        </form>
      ) : null}

      {tab === "book" ? (
        <form action={bookAction} aria-busy={pending} className="mt-5 grid gap-4 sm:grid-cols-2">
          <fieldset disabled={pending} className="contents">
          <input className="hidden" name="website" tabIndex={-1} autoComplete="off" />
          <Field label="Contact name">
            <input name="contactName" required className={input} placeholder="Point of contact" />
          </Field>
          <Field label="Organization / college">
            <input name="organization" required className={input} placeholder="College / fest / brand" />
          </Field>
          <Field label="Email">
            <input name="email" type="email" required className={input} placeholder="ops@org.com" />
          </Field>
          <Field label="Phone (optional)">
            <input name="phone" className={input} placeholder="+91..." />
          </Field>
          <Field label="Event type">
            <input name="eventType" required className={input} placeholder="Fest / campus activation / sponsor event" />
          </Field>
          <Field label="City">
            <input name="city" required className={input} placeholder="City" />
          </Field>
          <Field label="Preferred date (optional)">
            <input name="preferredDate" type="date" className={input} />
          </Field>
          <Field label="Expected audience (optional)">
            <input name="expectedAudience" className={input} placeholder="e.g. 5000" />
          </Field>
          <Field label="Approx. budget (optional)">
            <input name="approximateBudget" className={input} placeholder="Range or expectation" />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Notes (optional)">
              <textarea name="notes" className={textarea} placeholder="Space constraints, sponsor requirements, timeline..." />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" size="lg" className="w-full" disabled={pending}>
              {pending ? "Sending..." : "Request a Booking Call"}
            </Button>
          </div>
          </fieldset>
        </form>
      ) : null}

      {tab === "inquiry" ? (
        <form action={inqAction} aria-busy={pending} className="mt-5 grid gap-4 sm:grid-cols-2">
          <fieldset disabled={pending} className="contents">
          <input className="hidden" name="website" tabIndex={-1} autoComplete="off" />
          <input type="hidden" name="type" value="SPONSOR" />
          <Field label="Name">
            <input name="name" required className={input} placeholder="Your full name" />
          </Field>
          <Field label="Organization">
            <input name="organization" className={input} placeholder="Brand / agency / college" />
          </Field>
          <Field label="Email">
            <input name="email" type="email" required className={input} placeholder="you@company.com" />
          </Field>
          <Field label="Phone (optional)">
            <input name="phone" className={input} placeholder="+91..." />
          </Field>
          <Field label="City (optional)">
            <input name="city" className={input} placeholder="City" />
          </Field>
          <Field label="Event type (optional)">
            <input name="eventType" className={input} placeholder="Sponsor activation / college fest / campus tour" />
          </Field>
          <Field label="Audience size (optional)">
            <input name="audienceSize" className={input} placeholder="e.g. 12000" />
          </Field>
          <Field label="Event date (optional)">
            <input name="eventDate" type="date" className={input} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Message">
              <textarea name="message" required className={textarea} placeholder="Tell us what you're trying to achieve - visibility, content, footfall, campus positioning..." />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" size="lg" className="w-full" disabled={pending}>
              {pending ? "Sending..." : "Send Inquiry"}
            </Button>
          </div>
          </fieldset>
        </form>
      ) : null}
    </div>
  );
}
