"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Activity, Zap, BarChart3, AlertTriangle, Users } from "lucide-react";
import { cn } from "@/lib/cn";

gsap.registerPlugin(ScrollTrigger);

export function LiveEventSimulation() {
  const sectionRef = useRef<HTMLElement>(null);
  const elementsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Parallax and stagger reveal
      gsap.fromTo(
        elementsRef.current,
        { y: 50, opacity: 0, rotateX: 10 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration: 1.2,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
          },
        }
      );
      
      // Animated metrics
      const counters = document.querySelectorAll('.dx-counter');
      counters.forEach((counter) => {
        const target = parseFloat(counter.getAttribute('data-target') || '0');
        gsap.to(counter, {
          innerHTML: target,
          duration: 2.5,
          snap: { innerHTML: 1 },
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
          }
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-24 sm:py-32 overflow-hidden bg-[#050505]">
      {/* Cinematic Background Depth */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#e10600]/40 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#e10600]/40 to-transparent" />
        
        {/* Animated Scanline Overlay */}
        <div className="dx-scanline top-0 bottom-0 h-[200%]" />
        
        {/* Noise + Grid */}
        <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay bg-[url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E')]" />
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_70%)]" />

        {/* Ambient Red Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-[#e10600] rounded-[100%] opacity-[0.06] blur-[120px] dx-drift" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 z-10">
        <div className="text-center mb-16" ref={(el) => { elementsRef.current[0] = el; }}>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e10600]/30 bg-[#e10600]/10 px-4 py-1.5 text-xs font-semibold tracking-[0.22em] text-[#e10600] backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-[#e10600] animate-pulse" />
            LIVE EVENT SIMULATION
          </div>
          <h2 className="mt-6 font-mono text-4xl sm:text-6xl font-bold tracking-tighter text-white dx-glow-text">
            FEEL THE <span className="text-[#e10600]">TELEMETRY</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-white/60 max-w-2xl mx-auto font-sans">
            Real-time analytics, crowd energy tracking, and sponsor activation metrics. 
            Experience the pulse of a DriftX event through our live dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Telemetry View */}
          <div 
            ref={(el) => { elementsRef.current[1] = el; }}
            className="lg:col-span-8 dx-hover-card rounded-[32px] border border-white/10 bg-[#0d0d0f]/80 backdrop-blur-xl p-8 relative overflow-hidden group shadow-[0_20px_70px_rgba(0,0,0,0.8)]"
          >
            <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:opacity-40 transition-opacity">
              <Activity className="w-32 h-32 text-[#e10600]" />
            </div>
            
            <div className="flex items-center justify-between border-b border-white/10 pb-6 mb-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#e10600]/20 flex items-center justify-center border border-[#e10600]/30">
                  <Zap className="w-6 h-6 text-[#e10600]" />
                </div>
                <div>
                  <div className="font-mono text-xl text-white">APEX DYNAMICS</div>
                  <div className="text-xs font-semibold tracking-widest text-[#e10600]">SYSTEM ONLINE</div>
                </div>
              </div>
              <div className="text-right hidden sm:block">
                <div className="font-mono text-2xl text-white dx-counter" data-target="184">0</div>
                <div className="text-xs font-semibold tracking-widest text-white/50">ENTRY SPEED (KM/H)</div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              {[
                { label: "G-FORCE", value: "1.8", unit: "G", color: "text-[#e10600]" },
                { label: "SLIDE ANGLE", value: "42", unit: "DEG", color: "text-white" },
                { label: "TYRE TEMP", value: "115", unit: "°C", color: "text-[#e10600]" },
                { label: "RPM", value: "7800", unit: "", color: "text-white" },
              ].map((stat, i) => (
                <div key={i} className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                  <div className="text-[10px] font-semibold tracking-widest text-white/40 mb-2">{stat.label}</div>
                  <div className={`font-mono text-2xl font-bold ${stat.color}`}>
                    <span className="dx-counter" data-target={stat.value}>0</span>
                    <span className="text-sm ml-1 opacity-70">{stat.unit}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Simulated graph / wave */}
            <div className="h-24 w-full flex items-end gap-1 opacity-80">
              {[...Array(40)].map((_, i) => (
                <div 
                  key={i} 
                  className="w-full bg-gradient-to-t from-[#e10600]/80 to-transparent rounded-t-sm origin-bottom transition-all duration-300"
                  style={{ 
                    height: `${Math.max(10, Math.sin(i * 0.2) * 40 + Math.random() * 60)}%`,
                    opacity: Math.random() * 0.5 + 0.5
                  }}
                />
              ))}
            </div>
          </div>

          {/* Right Column Metrics */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* Crowd Energy */}
            <div 
              ref={(el) => { elementsRef.current[2] = el; }}
              className="dx-hover-card flex-1 rounded-[32px] border border-white/10 bg-[#0d0d0f]/80 backdrop-blur-xl p-8 shadow-[0_20px_70px_rgba(0,0,0,0.8)]"
            >
              <div className="flex items-center gap-3 mb-6">
                <Users className="w-5 h-5 text-[#e10600]" />
                <div className="font-mono text-sm tracking-widest text-white/80">CROWD ENERGY</div>
              </div>
              <div className="text-5xl font-mono font-bold text-white mb-2">
                <span className="dx-counter" data-target="94">0</span><span className="text-[#e10600]">%</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-[#e10600] w-[94%] shadow-[0_0_10px_#e10600]" />
              </div>
              <p className="mt-4 text-xs text-white/50 leading-relaxed font-sans">
                Acoustic sensors detecting peak decibel levels during twin battles.
              </p>
            </div>

            {/* Sponsor Impact */}
            <div 
              ref={(el) => { elementsRef.current[3] = el; }}
              className="dx-hover-card flex-1 rounded-[32px] border border-[#e10600]/20 bg-[linear-gradient(135deg,rgba(13,13,15,0.9),rgba(225,6,0,0.05))] backdrop-blur-xl p-8 shadow-[0_20px_70px_rgba(225,6,0,0.15)] relative overflow-hidden"
            >
              {/* Glass reflection */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent pointer-events-none" />
              <div className="flex items-center gap-3 mb-6">
                <BarChart3 className="w-5 h-5 text-white" />
                <div className="font-mono text-sm tracking-widest text-[#e10600]">BRAND REACH</div>
              </div>
              <div className="text-4xl font-mono font-bold text-white mb-1">
                <span className="dx-counter" data-target="2.4">0</span>M+
              </div>
              <div className="text-xs tracking-widest text-white/60 mb-4">IMPRESSIONS</div>
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#e10600] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#e10600]"></span>
                </span>
                <span className="text-xs text-[#e10600] font-semibold tracking-wider">LIVE TRACKING</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
