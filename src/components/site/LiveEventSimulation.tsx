"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Play, Pause, RotateCcw, Camera, Gauge, QrCode, Trophy } from "lucide-react";
import { cn } from "@/lib/cn";

import { useLiveSimulation } from "../simulation/useLiveSimulation";
import { DriftTrackMap } from "../simulation/DriftTrackMap";
import { TelemetryCard } from "../simulation/TelemetryCard";
import { RaceControlFeed } from "../simulation/RaceControlFeed";
import { DriverSpotlight } from "../simulation/DriverSpotlight";

gsap.registerPlugin(ScrollTrigger);

export function LiveEventSimulation() {
  const sectionRef = useRef<HTMLElement>(null);
  const elementsRef = useRef<(HTMLDivElement | null)[]>([]);

  const {
    status,
    driver,
    telemetry,
    feed,
    carProgress,
    startSimulation,
    pauseSimulation,
    resetSimulation
  } = useLiveSimulation();

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Parallax and stagger reveal
      gsap.fromTo(
        elementsRef.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="dx-control-room relative py-24 sm:py-32 overflow-hidden">
      {/* Cinematic Background Depth */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-[linear-gradient(90deg,transparent,rgba(var(--gold-rgb),0.35),rgba(var(--accent-rgb),0.30),transparent)]" />
        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-[linear-gradient(90deg,transparent,rgba(var(--gold-rgb),0.35),rgba(var(--accent-rgb),0.30),transparent)]" />

        {/* Animated Scanline Overlay */}
        <div className="dx-scanline top-0 bottom-0 h-[200%]" />

        {/* Noise + Grid */}
        <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay bg-[url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E')]" />
        <div className="absolute inset-0 opacity-[0.055] bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_72%)]" />

        {/* Ambient operational glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[760px] h-[460px] bg-[var(--accent)] rounded-[100%] opacity-[0.035] blur-[120px] dx-drift" />
        <div className="absolute left-[18%] top-[38%] h-[280px] w-[420px] rounded-[100%] bg-[var(--gold)] opacity-[0.028] blur-[110px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 z-10">
        <div className="text-center mb-12" ref={(el) => { elementsRef.current[0] = el; }}>
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-4 py-1.5 text-xs font-semibold tracking-[0.22em] text-[var(--accent)]">
            <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
            DRIFTX RACE CONTROL
          </div>
          <h2 className="mt-6 font-mono text-4xl sm:text-6xl font-bold tracking-normal text-[var(--fg-0)] dx-glow-text">
            EVENT-DAY <span className="text-[var(--gold)]">CONTROL ROOM</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[var(--fg-1)] max-w-3xl mx-auto font-sans">
            This is the same race-control style dashboard DriftX can run on venue screens:
            heat timing, live driver cards, sponsor moments, QR pass flow, and post-race proof.
          </p>
        </div>

        <div className="mb-8 grid gap-3 sm:grid-cols-3" ref={(el) => { elementsRef.current[1] = el; }}>
          {[
            { icon: Gauge, title: "Live heat timing", body: "Lap pace, sector timing, grip, and race mode make the event feel professionally managed." },
            { icon: Trophy, title: "Sponsor-ready moments", body: "Driver cards, leaderboards, and podium cues create clean brand visibility during the run." },
            { icon: QrCode, title: "Ticket flow proof", body: "The same system connects bookings, QR passes, check-in, and confirmed attendee records." },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="dx-hover-card rounded-[22px] border border-[var(--stroke)] bg-[var(--card)] p-5 text-left">
              <Icon className="h-5 w-5 text-[var(--accent)]" />
              <div className="mt-4 font-mono text-lg font-bold text-[var(--fg-0)]">{title}</div>
              <p className="mt-2 text-sm leading-6 text-[var(--fg-1)]">{body}</p>
            </div>
          ))}
        </div>

        {/* Control Panel */}
        <div className="mb-8 flex flex-wrap items-center justify-center gap-4" ref={(el) => { elementsRef.current[2] = el; }}>
          <button
            suppressHydrationWarning
            onClick={status === 'running' ? pauseSimulation : startSimulation}
            data-cursor-text={status === 'running' ? 'PAUSE' : 'IGNITE'}
            className={cn(
              "flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold tracking-widest transition-all duration-300",
              status === 'running'
                ? "bg-[var(--glass)] text-[var(--fg-0)] hover:bg-[var(--card-strong)] border border-[var(--stroke)]"
                : "bg-[var(--accent)] text-white hover:bg-[var(--accent-strong)] hover:shadow-[0_0_20px_rgba(var(--accent-rgb),0.5)] border border-transparent"
            )}
          >
            {status === 'running' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {status === 'running' ? 'PAUSE HEAT' : status === 'idle' || status === 'finished' ? 'RUN DEMO HEAT' : 'RESUME HEAT'}
          </button>

          <button
            suppressHydrationWarning
            onClick={resetSimulation}
            disabled={status === 'idle'}
            data-cursor-text="RESET"
            className="flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold tracking-widest bg-[var(--glass)] text-[var(--fg-1)] hover:bg-[var(--card-strong)] hover:text-[var(--fg-0)] transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-[var(--stroke)]"
          >
            <RotateCcw className="w-4 h-4" />
            RESET
          </button>

          <button suppressHydrationWarning data-cursor-text="VIEW" className="flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold tracking-widest bg-[var(--glass)] text-[var(--fg-1)] hover:bg-[var(--card-strong)] hover:text-[var(--fg-0)] transition-all border border-[var(--stroke)] ml-auto hidden sm:flex">
            <Camera className="w-4 h-4" />
            VENUE SCREEN VIEW
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Track & Spotlights */}
          <div className="lg:col-span-8 flex flex-col gap-6" ref={(el) => { elementsRef.current[3] = el; }}>

            {/* 3D Track View */}
            <div className="relative">
              <DriftTrackMap
                progress={carProgress}
                isDrifting={telemetry.driftAngle > 25}
                smokeLevel={telemetry.smokeLevel}
              />

              {/* Overlay Telemetry Mini-Cards */}
              <div className="absolute top-4 left-4 grid grid-cols-2 gap-2">
                 <div className="px-3 py-2 rounded-xl bg-[var(--glass)] border border-[var(--stroke)] backdrop-blur-md">
                    <div className="text-[9px] text-[var(--fg-1)] tracking-widest">SECTOR TIME</div>
                    <div className="font-mono text-lg text-[var(--accent)] font-bold">{telemetry.sectorTime}</div>
                 </div>
                 <div className="px-3 py-2 rounded-xl bg-[var(--glass)] border border-[var(--stroke)] backdrop-blur-md">
                    <div className="text-[9px] text-[var(--fg-1)] tracking-widest">MODE</div>
                    <div className="font-mono text-sm text-[var(--fg-0)] font-bold mt-1">QUALIFYING</div>
                 </div>
              </div>
            </div>

            {/* Main Telemetry Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4" ref={(el) => { elementsRef.current[4] = el; }}>
              <TelemetryCard label="SPEED" value={telemetry.speed} unit="KM/H" accent={telemetry.speed > 120} />
              <TelemetryCard label="RACING LINE" value={telemetry.driftAngle} unit="%" accent={telemetry.driftAngle > 45} />
              <TelemetryCard label="G-FORCE" value={telemetry.gForce} unit="G" accent={telemetry.gForce > 1.8} />
              <TelemetryCard label="TYRE GRIP" value={telemetry.smokeLevel} unit="%" accent={telemetry.smokeLevel > 70} />
            </div>

          </div>

          {/* Right Column: Driver & Feed */}
          <div className="lg:col-span-4 flex flex-col gap-6" ref={(el) => { elementsRef.current[5] = el; }}>

            <DriverSpotlight driver={driver} status={status} />

            {/* Crowd Energy Focus */}
            <div className="dx-hover-card rounded-[32px] border border-[var(--stroke)] bg-[var(--card)] p-6 shadow-[var(--shadow-soft)]">
               <div className="text-xs font-semibold tracking-widest text-[var(--fg-1)] mb-3">VENUE ENERGY LEVEL</div>
               <div className="flex items-end gap-2 mb-2">
                  <span className="font-mono text-4xl font-bold text-[var(--fg-0)]">{telemetry.crowdEnergy}</span>
                  <span className="text-xl text-[var(--accent)] font-bold mb-1">%</span>
               </div>
               <div className="w-full h-1.5 bg-[var(--glass)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[var(--accent)]/50 to-[var(--accent)] transition-all duration-300"
                    style={{ width: `${telemetry.crowdEnergy}%` }}
                  />
               </div>
            </div>

            <div className="flex-1 min-h-[300px]">
              <RaceControlFeed feed={feed} />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
