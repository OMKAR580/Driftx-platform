"use client";

import { useEffect, useState } from "react";

const sections = ["about", "advantages", "process", "colleges", "sponsors", "impact", "media"];

export function StickyTelemetryRail() {
  const [active, setActive] = useState("about");

  useEffect(() => {
    const els = sections
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit?.target?.id) setActive(hit.target.id);
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0.15 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="pointer-events-none fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 xl:block">
      <div className="rounded-2xl border border-white/12 bg-black/45 p-3 backdrop-blur">
        <div className="mb-2 text-[10px] font-semibold tracking-[0.2em] text-white/50">TELEMETRY</div>
        <div className="space-y-2">
          {sections.map((id) => (
            <div key={id} className="flex items-center gap-2">
              <span
                className={`h-1.5 w-1.5 rounded-full ${active === id ? "bg-[rgba(65,230,255,0.95)] shadow-[0_0_12px_rgba(65,230,255,0.7)]" : "bg-white/30"}`}
              />
              <span className={`text-[10px] tracking-[0.12em] ${active === id ? "text-white" : "text-white/45"}`}>
                {id.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

