"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function CinematicPreloader() {
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<"tagline" | "brand" | "off">("tagline");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || sessionStorage.getItem("driftx_intro_seen")) {
      return;
    }

    const showTimer = window.setTimeout(() => {
      setVisible(true);
    }, 0);

    const t1 = window.setTimeout(() => setPhase("brand"), 1250);
    const t2 = window.setTimeout(() => setPhase("off"), 2550);
    const t3 = window.setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem("driftx_intro_seen", "true");
    }, 3250);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  const handleSkip = () => {
    setVisible(false);
    sessionStorage.setItem("driftx_intro_seen", "true");
  };

  const lampRotate = phase === "tagline" ? -28 : phase === "brand" ? 12 : 4;
  const lightOn = phase !== "off";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="spotlight-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[99999] flex items-center justify-center overflow-hidden bg-[#040405]"
        >
          {/* Ambient red + white radial glow when lamp is on */}
          <motion.div
            aria-hidden="true"
            animate={{ opacity: lightOn ? 1 : 0 }}
            transition={{ duration: 0.4 }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(52% 42% at 50% 48%, rgba(255, 255, 255, 0.08), rgba(185, 28, 28, 0.14) 50%, transparent 80%)",
            }}
          />

          {/* Hanging Pendant Lamp + White Light Cone */}
          <motion.div
            aria-hidden="true"
            initial={{ rotate: -42 }}
            animate={{ rotate: lampRotate }}
            transition={{
              type: "spring",
              stiffness: 55,
              damping: 14,
              mass: 1.2,
            }}
            style={{ transformOrigin: "50% 0%" }}
            className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2"
          >
            {/* Cord */}
            <div className="mx-auto h-[24vh] w-[1.5px] bg-gradient-to-b from-white/20 to-[#dc2626]/80" />

            {/* Lamp Shade SVG */}
            <div className="relative -mt-1 flex flex-col items-center">
              <svg
                width="92"
                height="46"
                viewBox="0 0 92 46"
                fill="none"
                className="relative z-10"
              >
                <path
                  d="M38 4C38 2 41 0 46 0C51 0 54 2 54 4L88 40C90 42 88 44 84 44H8C4 44 2 42 4 40L38 4Z"
                  fill="#080708"
                  stroke={lightOn ? "#dc2626" : "rgba(220, 38, 38, 0.35)"}
                  strokeWidth="1.5"
                />
                {/* White Bulb */}
                <ellipse
                  cx="46"
                  cy="43"
                  rx="36"
                  ry="4"
                  fill={lightOn ? "#ffffff" : "#1c1917"}
                />
              </svg>

              {/* White Volumetric Spotlight Cone */}
              <motion.div
                animate={{
                  opacity: lightOn ? 0.95 : 0,
                  scaleY: lightOn ? 1 : 0.85,
                }}
                transition={{ duration: 0.35 }}
                style={{
                  transformOrigin: "50% 0%",
                  clipPath: "polygon(36% 0%, 64% 0%, 100% 100%, 0% 100%)",
                  background:
                    "linear-gradient(180deg, rgba(255, 255, 255, 0.32) 0%, rgba(255, 255, 255, 0.10) 55%, transparent 100%)",
                }}
                className="-mt-1 h-[42vh] w-[360px] blur-[8px]"
              />
            </div>
          </motion.div>

          {/* Center Illuminated Typography */}
          <div className="relative z-10 mt-10 px-6 text-center select-none">
            <AnimatePresence mode="wait">
              {phase === "tagline" ? (
                <motion.div
                  key="tagline"
                  initial={{ opacity: 0, filter: "blur(6px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, filter: "blur(6px)" }}
                  transition={{ duration: 0.45 }}
                  className="font-mono text-2xl tracking-wide sm:text-4xl"
                >
                  <span className="text-white/50">Karting </span>
                  <span className="font-bold text-[#ef4444] drop-shadow-[0_0_24px_rgba(255,255,255,0.28)]">
                    Redefined
                  </span>
                </motion.div>
              ) : (
                <motion.div
                  key="brand"
                  initial={{ opacity: 0, scale: 0.96, filter: "blur(6px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  transition={{ duration: 0.45 }}
                  className="flex items-baseline justify-center gap-2.5"
                >
                  <span
                    className={`font-mono text-5xl font-black tracking-tight transition-all duration-300 sm:text-7xl ${
                      lightOn
                        ? "text-[#dc2626] drop-shadow-[0_0_28px_rgba(255,255,255,0.35)]"
                        : "text-[#b91c1c]"
                    }`}
                  >
                    DRIFTX
                  </span>
                  <span
                    className={`font-mono text-sm font-semibold tracking-[0.22em] transition-colors duration-300 sm:text-base ${
                      lightOn ? "text-white" : "text-white/70"
                    }`}
                  >
                    INDIA
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Skip Button */}
          <button
            type="button"
            onClick={handleSkip}
            className="absolute bottom-6 right-6 z-20 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 font-mono text-xs uppercase tracking-widest text-white/60 transition hover:border-[#dc2626]/50 hover:text-white"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
