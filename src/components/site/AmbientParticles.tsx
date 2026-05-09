"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export function AmbientParticles() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!containerRef.current || !mounted) return;

    const particles = Array.from(containerRef.current.children);
    
    // Animate each particle floating upwards and drifting
    particles.forEach((particle) => {
      const depth = parseFloat(particle.getAttribute("data-depth") || "1");
      const speed = parseFloat(particle.getAttribute("data-speed") || "1");
      
      gsap.to(particle, {
        y: "-=150",
        x: `+=${(Math.random() - 0.5) * 100}`,
        rotation: (Math.random() - 0.5) * 360,
        duration: (Math.random() * 5 + 5) / speed,
        ease: "none",
        repeat: -1,
        yoyo: true,
      });

      // Simple parallax on mouse move
      const handleMouseMove = (e: MouseEvent) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 20 * depth;
        const y = (e.clientY / window.innerHeight - 0.5) * 20 * depth;
        gsap.to(particle, { x, y, duration: 2, ease: "power2.out", overwrite: "auto" });
      };

      window.addEventListener("mousemove", handleMouseMove);
      return () => window.removeEventListener("mousemove", handleMouseMove);
    });
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Motion blur streaks */}
      <div 
        className="absolute w-64 h-1 bg-gradient-to-r from-transparent via-[#e10600] to-transparent blur-sm opacity-30 top-1/4 -left-32 -rotate-12"
        data-depth="2.5"
        data-speed="1.5"
      />
      <div 
        className="absolute w-96 h-2 bg-gradient-to-r from-transparent via-[#e10600] to-transparent blur-md opacity-20 top-2/3 right-1/4 -rotate-6"
        data-depth="1.2"
        data-speed="0.8"
      />
      
      {/* Glowing dust motes */}
      {mounted && [...Array(15)].map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-white shadow-[0_0_10px_#ffffff,0_0_20px_#e10600]"
          style={{
            width: Math.random() * 3 + 1 + 'px',
            height: Math.random() * 3 + 1 + 'px',
            top: Math.random() * 100 + '%',
            left: Math.random() * 100 + '%',
            opacity: Math.random() * 0.5 + 0.1,
          }}
          data-depth={Math.random() * 3 + 0.5}
          data-speed={Math.random() * 0.5 + 0.2}
        />
      ))}
    </div>
  );
}
