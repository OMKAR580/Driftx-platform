"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { cn } from "@/lib/cn";

gsap.registerPlugin(ScrollTrigger);

export function Reveal({
  children,
  className,
  delay = 0,
  y = 18,
  scale = 1,
  blur = 10,
  variant = "up",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  scale?: number;
  blur?: number;
  variant?: "up" | "left" | "right" | "zoom";
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const from =
        variant === "left"
          ? { opacity: 0, x: -24, scale, filter: `blur(${blur}px)` }
          : variant === "right"
            ? { opacity: 0, x: 24, scale, filter: `blur(${blur}px)` }
            : variant === "zoom"
              ? { opacity: 0, y: y * 0.5, scale: 0.92, filter: `blur(${blur}px)` }
              : { opacity: 0, y, scale, filter: `blur(${blur}px)` };
      gsap.set(el, from);
      gsap.to(el, {
        opacity: 1,
        y: 0,
        x: 0,
        scale: 1,
        filter: "blur(0px)",
        duration: 1.05,
        delay,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 78%",
          toggleActions: "play none none reverse",
        },
      });
    }, el);

    return () => ctx.revert();
  }, [blur, delay, scale, variant, y]);

  return (
    <div ref={ref} className={cn("will-change-transform", className)}>
      {children}
    </div>
  );
}

