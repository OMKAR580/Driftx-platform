"use client";

import React from "react";

const partners = [
  "ABHIBUS",
  "PRERA",
  "RED BULL",
  "BELGIAN WAFFLE",
  "IDFC FIRST Bank",
  "THE APPLICABLE",
  "DEJA BREW",
  "LYNQUP",
  "NALANDA FOUNDATION",
  "CODEMIA",
  "NEFER JEWELLERY",
  "PITCHIN",
  "DOMINO'S",
];

const marqueeItems = [...partners, ...partners];

export function Collaborators() {
  return (
    <section className="overflow-hidden border-t border-[var(--stroke)] bg-[var(--bg-1)] py-16 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-4 text-center sm:px-6">
        <div className="text-xs font-bold tracking-[0.2em] text-white">
          TRUSTED BY THE BEST
        </div>
        <h2 className="mt-4 font-mono text-3xl font-medium tracking-wide text-[var(--accent)] drop-shadow-[0_0_16px_rgba(var(--accent-rgb),0.6)] sm:text-4xl">
          Collaborators & Partners
        </h2>
      </div>

      <div className="pause-on-hover group relative mt-12 w-full overflow-hidden before:absolute before:left-0 before:top-0 before:z-10 before:h-full before:w-[80px] before:bg-gradient-to-r before:from-[var(--bg-1)] before:to-transparent after:absolute after:right-0 after:top-0 after:z-10 after:h-full after:w-[80px] after:bg-gradient-to-l after:from-[var(--bg-1)] after:to-transparent sm:mt-16">
        
        <div className="flex w-max animate-dx-marquee items-center gap-4 pl-4 group-hover:[animation-play-state:paused] sm:gap-6 sm:pl-6">
          {marqueeItems.map((partner, idx) => (
            <div
              key={`${partner}-${idx}`}
              className="flex h-16 min-w-[200px] cursor-pointer items-center justify-center rounded-xl border border-[var(--stroke)] bg-[var(--bg-0)] px-6 text-sm font-semibold tracking-widest text-[var(--fg-1)] transition-all duration-300 hover:scale-110 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:shadow-[0_0_20px_rgba(var(--accent-rgb),0.35)] sm:min-w-[240px] sm:px-8"
            >
              {partner}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
