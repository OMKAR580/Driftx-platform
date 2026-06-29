"use client";

import { Reveal } from "@/components/motion/Reveal";
import { Quote } from "lucide-react";

const testimonials = [
  {
    quote: "DriftX turns a campus activity into a proper race-day attraction with clear flow, timing, and content moments.",
    author: "Campus Organizer",
    role: "Student Fest Team",
  },
  {
    quote: "The package is easy to explain to sponsors because the event has visible zones, digital passes, and a content plan.",
    author: "Brand Partner",
    role: "Youth Activation Team",
  },
  {
    quote: "A structured karting format gives students something premium while keeping organizer responsibilities clear.",
    author: "Operations Lead",
    role: "College Event Committee",
  }
];

export function Testimonials() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <Reveal>
            <div className="text-xs font-semibold tracking-[0.22em] text-[var(--accent)] mb-3">PROOF OF EXECUTION</div>
            <h2 className="text-4xl font-mono text-white">What They Say</h2>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, idx) => (
            <Reveal key={idx} delay={idx * 0.1} variant="up">
              <div className="dx-hover-card h-full rounded-[24px] border border-[var(--stroke)] bg-[#0d0d0f] p-8 flex flex-col relative group">
                <Quote className="w-10 h-10 text-[var(--accent)] opacity-20 absolute top-6 right-6 group-hover:opacity-100 transition-opacity duration-500" />
                <p className="text-[var(--fg-1)] leading-relaxed flex-1 italic text-lg mb-8">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="flex items-center gap-4 mt-auto">
                  <div className="w-12 h-12 rounded-full bg-[rgba(var(--accent-rgb),0.2)] border border-[var(--accent)]/50 flex items-center justify-center">
                    <span className="font-bold text-white text-lg">{t.author.charAt(0)}</span>
                  </div>
                  <div>
                    <h4 className="text-white font-bold">{t.author}</h4>
                    <p className="text-sm text-[var(--accent)] font-semibold">{t.role}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
