"use client";

import { useEffect, useMemo, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function HeroStoryBeats() {
  const beats = useMemo(
    () => [
      { title: "IGNITION", body: "Audience attention locks in before the first run." },
      { title: "DRIFT", body: "Precision, smoke, sound, and spectacle in sync." },
      { title: "IMPACT", body: "Sponsors, colleges, and content teams get measurable value." },
    ],
    [],
  );
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const trigger = ScrollTrigger.create({
      trigger: "#hero",
      start: "top top",
      end: "bottom top",
      scrub: 0.4,
      onUpdate: (self) => {
        const i = Math.min(beats.length - 1, Math.floor(self.progress * beats.length));
        setIndex(i);
      },
    });
    return () => trigger.kill();
  }, [beats.length]);

  return (
    <div className="mt-6 max-w-md rounded-2xl border border-white/12 bg-black/35 p-4 backdrop-blur">
      <div className="text-[11px] font-semibold tracking-[0.22em] text-white/55">STORY BEAT</div>
      <div className="mt-2 font-mono text-sm text-[rgba(65,230,255,0.95)]">{beats[index].title}</div>
      <div className="mt-1 text-sm leading-6 text-white/75">{beats[index].body}</div>
    </div>
  );
}

