"use client";

import { Reveal } from "@/components/motion/Reveal";
import { Quote } from "lucide-react";

const testimonials = [
  {
    quote: "DriftX brought an insane level of energy to our fest. The operations were incredibly tight, and the crowd response was unlike anything we've seen before.",
    author: "Rohan Desai",
    role: "Fest Convener, IIT Bombay",
  },
  {
    quote: "As a sponsor, you want visibility and association with high-quality execution. DriftX delivers exactly that—a premium motorsport asset for the youth segment.",
    author: "Aditi Sharma",
    role: "Marketing Head, Energy Brand",
  },
  {
    quote: "The safest and most organized motorsport event we've hosted on campus. Their telemetry and technical setup make it feel like an international event.",
    author: "Dr. K. Menon",
    role: "Dean of Student Affairs",
  }
];

export function Testimonials() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <Reveal>
            <div className="text-xs font-semibold tracking-[0.22em] text-[#e60000] mb-3">PROOF OF EXECUTION</div>
            <h2 className="text-4xl font-mono text-white">What They Say</h2>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, idx) => (
            <Reveal key={idx} delay={idx * 0.1} variant="up">
              <div className="dx-hover-card h-full rounded-[24px] border border-[var(--stroke)] bg-[#0a0a0a] p-8 flex flex-col relative group">
                <Quote className="w-10 h-10 text-[#e60000] opacity-20 absolute top-6 right-6 group-hover:opacity-100 transition-opacity duration-500" />
                <p className="text-[var(--fg-1)] leading-relaxed flex-1 italic text-lg mb-8">
                  "{t.quote}"
                </p>
                <div className="flex items-center gap-4 mt-auto">
                  <div className="w-12 h-12 rounded-full bg-[rgba(230,0,0,0.2)] border border-[#e60000]/50 flex items-center justify-center">
                    <span className="font-bold text-white text-lg">{t.author.charAt(0)}</span>
                  </div>
                  <div>
                    <h4 className="text-white font-bold">{t.author}</h4>
                    <p className="text-sm text-[#e60000] font-semibold">{t.role}</p>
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
