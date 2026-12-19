"use client";

import { Flame, Zap } from "lucide-react";
import { useState, useRef, useSyncExternalStore } from "react";
import { motion } from "framer-motion";

interface Particle {
  id: number;
  delay: number;
  duration: number;
}

type Theme = "red" | "green";
const themeStorageKey = "driftx-theme";
const themeChangeEvent = "driftx-theme-change";

function preferredTheme(): Theme {
  if (typeof window === "undefined") return "red";
  const stored = window.localStorage.getItem(themeStorageKey);
  if (stored === "red" || stored === "green") return stored;
  return "red";
}

function subscribeToThemeChanges(onChange: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(themeChangeEvent, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(themeChangeEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export default function CinematicThemeSwitcher() {
  const theme = useSyncExternalStore(subscribeToThemeChanges, preferredTheme, () => "red");
  const isGreen = theme === "green";

  const [particles, setParticles] = useState<Particle[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const generateParticles = () => {
    const newParticles: Particle[] = [];
    for (let i = 0; i < 3; i++) {
      newParticles.push({
        id: i,
        delay: i * 0.08,
        duration: 0.55 + i * 0.1,
      });
    }

    setParticles(newParticles);
    setIsAnimating(true);

    setTimeout(() => {
      setIsAnimating(false);
      setParticles([]);
    }, 950);
  };

  const handleToggle = () => {
    generateParticles();
    const nextTheme: Theme = isGreen ? "red" : "green";
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem(themeStorageKey, nextTheme);
    window.dispatchEvent(new Event(themeChangeEvent));
  };

  return (
    <div className="relative inline-block">
      <motion.button
        ref={toggleRef}
        suppressHydrationWarning
        type="button"
        onClick={handleToggle}
        className="relative flex h-10 w-[72px] items-center rounded-full p-1 transition-all duration-300 focus:outline-none"
        style={{
          background: isGreen
            ? "radial-gradient(ellipse at top left, #0f2922 0%, #071713 45%, #030a08 100%)"
            : "radial-gradient(ellipse at top left, #2a0a0e 0%, #140507 45%, #060304 100%)",
          boxShadow: isGreen
            ? "inset 3px 3px 8px rgba(0, 0, 0, 0.9), inset -3px -3px 8px rgba(20, 184, 166, 0.25), 0 4px 16px rgba(0, 0, 0, 0.5)"
            : "inset 3px 3px 8px rgba(0, 0, 0, 0.9), inset -3px -3px 8px rgba(185, 28, 28, 0.28), 0 4px 16px rgba(0, 0, 0, 0.5)",
          border: isGreen
            ? "1.5px solid rgba(20, 184, 166, 0.4)"
            : "1.5px solid rgba(185, 28, 28, 0.45)",
        }}
        aria-label={`Switch to ${isGreen ? "Black, Red & Gold" : "Black & Green"} theme`}
        title={isGreen ? "Switch to Black, Red & Gold" : "Switch to Black & Green"}
        role="switch"
        aria-checked={isGreen}
        whileTap={{ scale: 0.96 }}
      >
        {/* Inner groove rim */}
        <div
          className="pointer-events-none absolute inset-[2px] rounded-full"
          style={{
            boxShadow:
              "inset 0 2px 5px rgba(0, 0, 0, 0.9), inset 0 -1px 2px rgba(255, 255, 255, 0.08)",
          }}
        />

        {/* Glossy overlay */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(ellipse at top, rgba(255, 255, 255, 0.12) 0%, transparent 55%)",
            mixBlendMode: "overlay",
          }}
        />

        {/* Track icons */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-2.5">
          <Flame size={13} className={!isGreen ? "text-red-400/90" : "text-white/30"} />
          <Zap size={13} className={isGreen ? "text-emerald-400/90" : "text-white/30"} />
        </div>

        {/* Spring Thumb */}
        <motion.div
          className="relative z-10 flex h-[30px] w-[30px] items-center justify-center overflow-hidden rounded-full"
          style={{
            background: isGreen
              ? "linear-gradient(145deg, #14b8a6 0%, #0f8f82 55%, #0b4f46 100%)"
              : "linear-gradient(145deg, #dc2626 0%, #b91c1c 55%, #7f1d1d 100%)",
            boxShadow: isGreen
              ? "inset 1px 1px 3px rgba(255, 255, 255, 0.35), inset -2px -2px 4px rgba(0, 0, 0, 0.6), 0 4px 14px rgba(20, 184, 166, 0.45)"
              : "inset 1px 1px 3px rgba(245, 185, 66, 0.4), inset -2px -2px 4px rgba(0, 0, 0, 0.6), 0 4px 14px rgba(185, 28, 28, 0.5)",
            border: isGreen
              ? "1.5px solid rgba(94, 234, 212, 0.45)"
              : "1.5px solid rgba(245, 185, 66, 0.45)",
          }}
          animate={{
            x: isGreen ? 32 : 0,
          }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 20,
          }}
        >
          {/* Thumb shine */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background:
                "linear-gradient(to bottom, rgba(255, 255, 255, 0.38) 0%, transparent 45%, rgba(0, 0, 0, 0.15) 100%)",
              mixBlendMode: "overlay",
            }}
          />

          {/* Grainy expanding particle burst */}
          {isAnimating &&
            particles.map((particle) => (
              <motion.div
                key={particle.id}
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <motion.div
                  className="absolute rounded-full"
                  style={{
                    width: "8px",
                    height: "8px",
                    background: isGreen
                      ? "radial-gradient(circle, rgba(74, 222, 128, 0.75) 0%, rgba(74, 222, 128, 0) 70%)"
                      : "radial-gradient(circle, rgba(245, 185, 66, 0.8) 0%, rgba(220, 38, 38, 0) 70%)",
                  }}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 5.5, opacity: [0, 1, 0] }}
                  transition={{
                    duration: particle.duration,
                    delay: particle.delay,
                    ease: "easeOut",
                  }}
                >
                  <div
                    className="absolute inset-0 rounded-full opacity-40"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
                      mixBlendMode: "overlay",
                    }}
                  />
                </motion.div>
              </motion.div>
            ))}

          <div className="relative z-10 text-white">
            {isGreen ? <Zap size={14} /> : <Flame size={14} />}
          </div>
        </motion.div>
      </motion.button>
    </div>
  );
}

