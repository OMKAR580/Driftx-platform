"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

function seededUnit(index: number, salt: number) {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

const dustMotes = Array.from({ length: 15 }, (_, index) => ({
  width: seededUnit(index, 1) * 3 + 1,
  height: seededUnit(index, 2) * 3 + 1,
  top: seededUnit(index, 3) * 100,
  left: seededUnit(index, 4) * 100,
  opacity: seededUnit(index, 5) * 0.5 + 0.1,
  depth: seededUnit(index, 6) * 3 + 0.5,
  speed: seededUnit(index, 7) * 0.5 + 0.2,
}));

export function AmbientParticles() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const particles = Array.from(containerRef.current.children);

    particles.forEach((particle, index) => {
      const speed = parseFloat(particle.getAttribute("data-speed") || "1");

      gsap.to(particle, {
        y: "-=150",
        x: `+=${(seededUnit(index, 8) - 0.5) * 100}`,
        rotation: (seededUnit(index, 9) - 0.5) * 360,
        duration: (seededUnit(index, 10) * 5 + 5) / speed,
        ease: "none",
        repeat: -1,
        yoyo: true,
      });
    });

    const handleMouseMove = (event: MouseEvent) => {
      const mx = event.clientX / window.innerWidth - 0.5;
      const my = event.clientY / window.innerHeight - 0.5;

      particles.forEach((particle) => {
        const depth = parseFloat(particle.getAttribute("data-depth") || "1");
        const x = mx * 20 * depth;
        const y = my * 20 * depth;
        gsap.to(particle, { x, y, duration: 2, ease: "power2.out", overwrite: "auto" });
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      <div
        className="absolute w-64 h-1 bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent blur-sm opacity-30 top-1/4 -left-32 -rotate-12"
        data-depth="2.5"
        data-speed="1.5"
      />
      <div
        className="absolute w-96 h-2 bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent blur-md opacity-20 top-2/3 right-1/4 -rotate-6"
        data-depth="1.2"
        data-speed="0.8"
      />

      {dustMotes.map((mote, index) => (
        <div
          key={index}
          className="absolute rounded-full bg-white shadow-[0_0_10px_#ffffff,0_0_20px_var(--accent)]"
          style={{
            width: `${mote.width}px`,
            height: `${mote.height}px`,
            top: `${mote.top}%`,
            left: `${mote.left}%`,
            opacity: mote.opacity,
          }}
          data-depth={mote.depth}
          data-speed={mote.speed}
        />
      ))}
    </div>
  );
}
