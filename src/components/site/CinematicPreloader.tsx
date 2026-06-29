"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function CinematicPreloader() {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    // Check for reduced motion preference
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setTimeout(() => {
      setPrefersReducedMotion(mediaQuery.matches);
    }, 0);

    // Skip if already seen in this session or reduced motion preferred
    if (sessionStorage.getItem("driftx_intro_seen") || mediaQuery.matches) {
      setTimeout(() => {
        setLoading(false);
      }, 0);
      return;
    }

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setLoading(false);
            sessionStorage.setItem("driftx_intro_seen", "true");
          }, 800);
          return 100;
        }
        return prev + Math.floor(Math.random() * 15) + 5;
      });
    }, 150);

    return () => clearInterval(interval);
  }, []);

  const handleSkip = () => {
    setLoading(false);
    sessionStorage.setItem("driftx_intro_seen", "true");
  };

  if (prefersReducedMotion) return null;

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: "-100%" }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#050505] overflow-hidden"
        >
          {/* Background Grid & Red Glow */}
          <div className="absolute inset-0 opacity-20 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[var(--accent)] rounded-full opacity-[0.08] blur-[100px]" />
          
          <div className="relative z-10 w-full max-w-sm px-6 flex flex-col items-center">
            {/* Identity */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <div className="text-xs font-semibold tracking-[0.3em] text-[var(--accent)] mb-3">DRIFTX COMMAND</div>
              <div className="font-mono text-4xl font-bold text-white tracking-normal">
                TELEMETRY<br/>
                <span className="text-white/40">INITIALIZING</span>
              </div>
            </motion.div>

            {/* Progress Bar HUD */}
            <div className="w-full mt-12">
              <div className="flex justify-between items-end mb-2">
                 <div className="text-[10px] text-white/50 font-mono tracking-widest uppercase">System Boot</div>
                 <div className="text-xs text-[var(--accent)] font-mono font-bold">{progress}%</div>
              </div>
              <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden relative">
                 <motion.div 
                   className="absolute top-0 left-0 h-full bg-[var(--accent)] shadow-[0_0_15px_var(--accent)]"
                   initial={{ width: "0%" }}
                   animate={{ width: `${progress}%` }}
                   transition={{ ease: "linear", duration: 0.2 }}
                 />
              </div>
            </div>

            {/* Skip Button */}
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              onClick={handleSkip}
              className="mt-12 text-[10px] text-white/40 tracking-[0.2em] uppercase hover:text-white transition-colors underline-offset-4 hover:underline"
            >
              [ SKIP INTRO ]
            </motion.button>
          </div>

          {/* Scanner Line */}
          <motion.div 
            className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent shadow-[0_0_10px_var(--accent)]"
            initial={{ y: 0, opacity: 0 }}
            animate={{ y: "100vh", opacity: [0, 1, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
