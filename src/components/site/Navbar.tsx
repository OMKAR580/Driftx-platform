"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";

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
    let rafId = 0;

    const updateActiveSection = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      setScrolled(scrollY > 12);

      // If near the bottom of the page, highlight the last section (contact)
      if (
        window.innerHeight + scrollY >=
        document.documentElement.scrollHeight - 48
      ) {
        setActive(ids[ids.length - 1] ?? "contact");
        return;
      }

      const triggerY = window.innerHeight * 0.38;
      let current = "hero";

      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          current = id;
        }
      }

      setActive(current);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateActiveSection);
      }
    };

    updateActiveSection();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled ? "bg-black/65 backdrop-blur-md" : "bg-transparent",
      )}
    >
      {/* Top thin hairline across viewport */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[rgba(var(--accent-rgb),0.45)] to-transparent" />

      <div className="relative mx-auto flex w-full items-center justify-between px-4 py-2.5 sm:px-6 lg:px-8 lg:py-0">
        {/* Left: Brand */}
        <Link
          href="/"
          className="group flex items-center gap-3 py-2"
        >
          <div className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-white/[0.04]">
            <div className="absolute inset-0 opacity-90 [background:radial-gradient(65%_65%_at_30%_30%,rgba(var(--accent-rgb),0.65),transparent_60%),radial-gradient(65%_65%_at_75%_75%,rgba(var(--gold-rgb),0.35),transparent_65%)]" />
            <span className="relative font-mono text-xs font-black tracking-tight text-white">DX</span>
          </div>
          <div className="flex items-baseline gap-1 leading-none">
            <span className="font-mono text-base font-bold tracking-tight text-white">
              DriftX
            </span>
            <span className="text-xs font-medium text-white/55">.in</span>
          </div>
        </Link>

        {/* Center: Top-docked Notch Tab (Desktop, dead-center) */}
        <nav
          aria-label="Primary"
          className="relative hidden items-center gap-1 rounded-b-2xl border-x border-b border-white/12 bg-[#0a0a0d]/95 px-5 py-2.5 shadow-[0_14px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl lg:absolute lg:left-1/2 lg:top-0 lg:flex lg:-translate-x-1/2"
        >
          {/* Left concave fillet */}
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="pointer-events-none absolute -left-4 top-0 h-4 w-4 text-[#0a0a0d]/95"
            fill="currentColor"
          >
            <path d="M16 0H0c8.837 0 16 7.163 16 16V0z" />
          </svg>
          {/* Right concave fillet */}
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="pointer-events-none absolute -right-4 top-0 h-4 w-4 text-[#0a0a0d]/95"
            fill="currentColor"
          >
            <path d="M0 0h16C7.163 0 0 7.163 0 16V0z" />
          </svg>

          {links.map((l) => {
            const isActive = active === l.id;
            return (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  setActive(l.id);
                  scrollToId(l.id);
                }}
                className={cn(
                  "relative cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                  isActive
                    ? "text-white"
                    : "text-white/70 hover:text-white",
                )}
              >
                <span className="relative z-10">{l.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="navbar-lamp"
                    className="absolute inset-0 -z-0 rounded-full bg-[rgba(var(--accent-rgb),0.14)]"
                    initial={false}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 30,
                    }}
                  >
                    <div className="absolute -top-2.5 left-1/2 h-1 w-8 -translate-x-1/2 rounded-t-full bg-[var(--accent)]">
                      <div className="absolute -left-2 -top-2 h-6 w-12 rounded-full bg-[rgba(var(--accent-rgb),0.38)] blur-md" />
                      <div className="absolute -top-1 h-6 w-8 rounded-full bg-[rgba(var(--accent-rgb),0.35)] blur-md" />
                      <div className="absolute left-2 top-0 h-4 w-4 rounded-full bg-[rgba(var(--accent-rgb),0.35)] blur-sm" />
                    </div>
                  </motion.div>
                )}
              </a>
            );
          })}
        </nav>

        {/* Right: Theme Toggle + Login/Admin + Primary CTA */}
        <div className="flex items-center gap-2.5 py-2">
          <ThemeToggle />

          <Link
            href="/admin/login"
            className="hidden h-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] px-4 text-sm font-medium text-white/85 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white sm:inline-flex"
          >
            Admin
          </Link>

          <Link
            href="/events"
            className="hidden h-10 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(var(--accent-rgb),0.3)] transition hover:bg-[var(--accent-strong)] lg:inline-flex"
          >
            <span>Book Passes</span>
            <ArrowRight className="h-3.5 w-3.5" />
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

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -8, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(10px)" }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="mx-auto mt-2 w-[calc(100%-2rem)] max-w-6xl overflow-hidden rounded-[22px] border border-white/10 bg-[#0a0a0d]/95 p-3 shadow-[0_18px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl lg:hidden"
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
                  className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left text-sm text-white/80 transition hover:border-white/18 hover:bg-white/[0.06] hover:text-white"
                >
                  {l.label}
                </a>
              ))}
              <Link
                href="/admin/login"
                onClick={() => setOpen(false)}
                className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left text-sm text-white/80 transition hover:bg-white/[0.06] hover:text-white"
              >
                Admin Login
              </Link>
              <Link
                href="/events"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-strong)]"
              >
                <span>Book Passes</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
