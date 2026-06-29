"use client";

import { motion } from "framer-motion";
import { Reveal } from "@/components/motion/Reveal";

const partners = [
  "Abhibus",
  "Prera",
  "Red Bull",
  "Belgian waffle",
  "IDFC FIRST Bank",
  "The Applicable",
  "DEJA BREW",
  "LYNQUP",
  "Nalanda foundation",
  "Codemia",
  "NEFER Jewelry",
  "PITCHIN",
  "DOMINO'S",
];

export function Collaborations() {
  return (
    <section className="py-20 overflow-hidden bg-[#050505] relative border-y border-[var(--stroke)]">
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_center,rgba(var(--accent-rgb),0.15)_0%,transparent_70%)]" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10 text-center mb-10">
        <Reveal>
          <div className="text-xs font-semibold tracking-[0.22em] text-[var(--accent)] mb-3">TRUSTED BY THE BEST</div>
          <h2 className="text-3xl font-mono text-white">Collaborators & Partners</h2>
        </Reveal>
      </div>

      <div className="relative flex overflow-hidden">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ repeat: Infinity, ease: "linear", duration: 30 }}
          className="flex whitespace-nowrap"
        >
          {/* Double array for seamless loop */}
          {[...partners, ...partners].map((partner, idx) => (
            <div
              key={idx}
              className="flex items-center justify-center min-w-[200px] h-20 mx-4 dx-hover-card bg-[rgba(255,255,255,0.02)] border border-[var(--stroke)] rounded-xl px-8 hover:border-[var(--accent)] transition-colors group"
            >
              <span className="font-bold text-[var(--fg-1)] tracking-widest text-lg group-hover:text-white transition-colors">
                {partner}
              </span>
            </div>
          ))}
        </motion.div>
        
        {/* Gradient overlays to fade edges */}
        <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#050505] to-transparent pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#050505] to-transparent pointer-events-none" />
      </div>
    </section>
  );
}
