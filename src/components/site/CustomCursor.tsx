"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function CustomCursor() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [hoverText, setHoverText] = useState("");
  const [isMobile, setIsMobile] = useState(true);

  useEffect(() => {
    // Hide default cursor globally if not mobile
    const checkMobile = () => {
      const mobile = window.matchMedia("(pointer: coarse)").matches;
      setIsMobile(mobile);
      if (!mobile) {
        document.documentElement.style.cursor = "none";
      }
    };
    checkMobile();

    // Check on resize as well
    window.addEventListener("resize", checkMobile);

    const mouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      const button = target.closest("button");
      const link = target.closest("a");
      const card = target.closest(".dx-hover-card");
      
      if (button || link || card) {
        setIsHovering(true);
        // Determine hover text
        if (target.closest("[data-cursor-text]")) {
           setHoverText(target.closest("[data-cursor-text]")?.getAttribute("data-cursor-text") || "");
        } else if (button && button.textContent?.toLowerCase().includes("start")) {
           setHoverText("IGNITE");
        } else if (link && link.getAttribute("href")?.startsWith("/")) {
           setHoverText("VIEW");
        } else if (card) {
           setHoverText("FOCUS");
        } else {
           setHoverText("");
        }
      } else {
        setIsHovering(false);
        setHoverText("");
      }
    };

    window.addEventListener("mousemove", mouseMove);
    window.addEventListener("mouseover", handleMouseOver);

    return () => {
      window.removeEventListener("resize", checkMobile);
      window.removeEventListener("mousemove", mouseMove);
      window.removeEventListener("mouseover", handleMouseOver);
      document.documentElement.style.cursor = "auto";
    };
  }, []);

  if (isMobile) return null;

  return (
    <>
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[99999] flex items-center justify-center mix-blend-difference"
        animate={{
          x: mousePosition.x - (isHovering ? 32 : 6),
          y: mousePosition.y - (isHovering ? 32 : 6),
          width: isHovering ? 64 : 12,
          height: isHovering ? 64 : 12,
          backgroundColor: isHovering ? "#ffffff" : "#14b8a6",
          borderRadius: isHovering ? "50%" : "50%",
        }}
        transition={{ type: "spring", stiffness: 800, damping: 35, mass: 0.1 }}
      >
        <AnimatePresence>
          {isHovering && hoverText && (
             <motion.span
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                className="font-mono text-[9px] font-bold tracking-widest text-black"
             >
                {hoverText}
             </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
      
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[99998] rounded-full border border-[var(--accent)]/40"
        animate={{
          x: mousePosition.x - 24,
          y: mousePosition.y - 24,
          width: 48,
          height: 48,
          scale: isHovering ? 1.5 : 1,
          backgroundColor: isHovering ? "rgba(20, 184, 166, 0.05)" : "rgba(20, 184, 166, 0)",
          opacity: isHovering ? 0 : 1, // hide the outer ring when hovering a big item to reduce clutter
        }}
        transition={{ type: "spring", stiffness: 300, damping: 25, mass: 0.2 }}
      />
    </>
  );
}
