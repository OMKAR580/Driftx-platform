"use client";

import { Reveal } from "@/components/motion/Reveal";
import { TrendingUp, Target, ShieldCheck, Zap } from "lucide-react";

export function FundingHighlight() {
  return (
    <section className="py-24 relative overflow-hidden bg-[#020202]">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23e10600\' fill-opacity=\'0.03\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')]" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <Reveal variant="left">
            <div className="text-xs font-semibold tracking-[0.22em] text-[var(--accent)] mb-3">SCALABLE BUSINESS MODEL</div>
            <h2 className="text-4xl md:text-5xl font-mono text-white leading-tight mb-6">
              Built for scalable campus activations.
            </h2>
            <p className="text-lg text-[var(--fg-1)] leading-relaxed mb-8">
              DriftX is more than a ticketed event. It is a partnership-ready karting platform designed for sponsor-led campus and youth event growth.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-[rgba(var(--accent-rgb),0.1)] flex items-center justify-center flex-shrink-0">
                  <Target className="w-5 h-5 text-[var(--accent)]" />
                </div>
                <div>
                  <h4 className="text-white font-bold mb-1">High Sponsor ROI</h4>
                  <p className="text-sm text-[var(--fg-1)]">Direct access to captive 18-24 demographics.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-[rgba(var(--accent-rgb),0.1)] flex items-center justify-center flex-shrink-0">
                  <ShieldCheck className="w-5 h-5 text-[var(--accent)]" />
                </div>
                <div>
                  <h4 className="text-white font-bold mb-1">Ops-First Safety</h4>
                  <p className="text-sm text-[var(--fg-1)]">Standardized barrier and marshal protocols.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-[rgba(var(--accent-rgb),0.1)] flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-5 h-5 text-[var(--accent)]" />
                </div>
                <div>
                  <h4 className="text-white font-bold mb-1">Predictable Scale</h4>
                  <p className="text-sm text-[var(--fg-1)]">A plug-and-play model for pan-India campuses.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-[rgba(var(--accent-rgb),0.1)] flex items-center justify-center flex-shrink-0">
                  <Zap className="w-5 h-5 text-[var(--accent)]" />
                </div>
                <div>
                  <h4 className="text-white font-bold mb-1">Content Engine</h4>
                  <p className="text-sm text-[var(--fg-1)]">Viral digital amplification post-event.</p>
                </div>
              </div>
            </div>
          </Reveal>
          
          <Reveal variant="right" delay={0.2}>
            <div className="dx-hover-card rounded-[28px] border border-[var(--stroke)] bg-[#0d0d0f] p-8 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-64 h-64 bg-[rgba(var(--accent-rgb),0.1)] blur-[80px] rounded-full pointer-events-none" />
               <h3 className="text-2xl font-bold text-white mb-6">Partnership Inquiries</h3>
               <p className="text-[var(--fg-1)] mb-8">
                 We are actively speaking with strategic partners, sponsors, and investors to fuel our next phase of expansion.
               </p>
               <a 
                 href="#register"
                 className="inline-flex w-full h-14 items-center justify-center rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-strong)] text-[15px] font-bold tracking-[0.02em] text-white transition-colors shadow-[0_0_20px_rgba(var(--accent-rgb),0.2)] hover:shadow-[0_0_30px_rgba(var(--accent-rgb),0.4)]"
               >
                 Request Investor Deck
               </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
