"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export function CountUp({
  value,
  suffix = "",
  durationMs = 1100,
}: {
  value: number;
  suffix?: string;
  durationMs?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [shown, setShown] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const formatted = useMemo(() => Intl.NumberFormat("en-IN"), []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (shown) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);

  useEffect(() => {
    if (!shown) return;
    const start = performance.now();
    let raf = 0;

    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / durationMs);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - p, 3);
      const current = Math.floor(eased * value);
      if (ref.current) ref.current.textContent = formatted.format(current) + suffix;
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [durationMs, formatted, shown, suffix, value]);

  return (
    <span ref={ref}>
      {shown ? `${formatted.format(value)}${suffix}` : `0${suffix}`}
    </span>
  );
}

