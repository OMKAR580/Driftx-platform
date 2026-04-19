"use client";

import { useRef } from "react";
import { cn } from "@/lib/cn";

export function MagneticLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLAnchorElement | null>(null);

  return (
    <a
      ref={ref}
      href={href}
      className={cn("inline-flex will-change-transform", className)}
      onMouseMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 10;
        const y = ((e.clientY - r.top) / r.height - 0.5) * 8;
        el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1.02)`;
      }}
      onMouseLeave={() => {
        const el = ref.current;
        if (!el) return;
        el.style.transform = "translate3d(0,0,0) scale(1)";
      }}
      style={{ transition: "transform 220ms ease" }}
    >
      {children}
    </a>
  );
}

