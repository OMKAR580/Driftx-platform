"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

import { cn } from "@/lib/cn";
import { ThemeToggle } from "@/components/site/ThemeToggle";

const links = [
  { id: "about", label: "About" },
  { id: "packages", label: "Packages" },
  { id: "achievements", label: "Proof" },
  { id: "process", label: "Process" },
  { id: "events", label: "Events" },
  { id: "media", label: "Media" },
  { id: "contact", label: "Contact" },
];

function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("hero");
  const [scrolled, setScrolled] = useState(false);

  const ids = useMemo(() => links.map((l) => l.id), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const els = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    if (!els.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => (b.intersectionRatio ?? 0) - (a.intersectionRatio ?? 0));
        const top = visible[0]?.target as HTMLElement | undefined;
        if (top?.id) setActive(top.id);
      },
      { rootMargin: "-30% 0px -60% 0px", threshold: [0.1, 0.2, 0.3, 0.4] },
    );

    for (const el of els) io.observe(el);
    return () => io.disconnect();
  }, [ids]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6">
      <div
        className={cn(
          "pointer-events-auto mx-auto flex w-full max-w-6xl items-center justify-between rounded-full border px-3 py-2 backdrop-blur transition",
          scrolled
            ? "border-white/12 bg-black/55 shadow-[0_18px_70px_rgba(0,0,0,0.55)]"
            : "border-white/10 bg-black/35",
        )}
      >
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-full px-3 py-2"
        >
          <div className="relative h-8 w-8 overflow-hidden rounded-full border border-white/12 bg-white/5">
            <div className="absolute inset-0 opacity-80 [background:radial-gradient(60%_60%_at_30%_30%,rgba(var(--accent-rgb),0.45),transparent_55%),radial-gradient(60%_60%_at_70%_70%,rgba(140,0,0,0.25),transparent_60%)]" />
          </div>
          <div className="leading-none">
            <div className="font-mono text-sm tracking-normal text-white">
              DriftX India
            </div>
            <div className="text-[11px] font-semibold tracking-[0.20em] text-white/55">
              KARTING | EVENTS
            </div>
          </div>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToId(l.id);
              }}
              className={cn(
                "dx-hover-card rounded-full px-3 py-2 text-sm transition",
                active === l.id
                  ? "bg-white/10 text-white"
                  : "text-white/70 hover:bg-white/[0.06] hover:text-white",
              )}
            >
              <span className="dx-hover-text">{l.label}</span>
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <Link
            href="/events"
            className="hidden lg:inline-flex h-9 items-center justify-center rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white shadow hover:bg-[var(--accent-strong)] transition-colors"
          >
            Events & Tickets
          </Link>

          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-white/85 transition hover:bg-white/[0.07] lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Open menu"
            suppressHydrationWarning
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -8, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(10px)" }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="pointer-events-auto mx-auto mt-3 w-full max-w-6xl overflow-hidden rounded-[22px] border border-white/10 bg-black/65 p-3 shadow-[0_18px_70px_rgba(0,0,0,0.55)] backdrop-blur lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              {links.map((l) => (
                <a
                  key={l.id}
                  href={`#${l.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setOpen(false);
                    scrollToId(l.id);
                  }}
                  className="dx-hover-card rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left text-sm text-white/80 transition hover:border-white/18 hover:bg-white/[0.06] hover:text-white"
                >
                  <span className="dx-hover-text">{l.label}</span>
                </a>
              ))}
              <Link
                href="/events"
                onClick={() => setOpen(false)}
                className="dx-hover-card col-span-2 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-strong)] px-4 py-3 text-left text-sm font-semibold text-white transition-colors"
              >
                Events & Tickets
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}


