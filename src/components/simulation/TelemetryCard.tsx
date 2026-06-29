import React, { useEffect, useRef } from "react";
import gsap from "gsap";

interface TelemetryCardProps {
  label: string;
  value: string | number;
  unit?: string;
  accent?: boolean;
}

export function TelemetryCard({ label, value, unit, accent = false }: TelemetryCardProps) {
  const valueRef = useRef<HTMLSpanElement>(null);
  const prevValue = useRef(value);

  useEffect(() => {
    if (typeof value === "number" && typeof prevValue.current === "number" && valueRef.current) {
      gsap.to(valueRef.current, {
        innerHTML: value,
        duration: 0.5,
        snap: { innerHTML: 0.1 }, // smooth snapping
        ease: "power2.out",
      });
    } else if (valueRef.current) {
        valueRef.current.innerText = value.toString();
    }
    prevValue.current = value;
  }, [value]);

  return (
    <div className={`dx-hover-card p-4 rounded-2xl border ${accent ? 'bg-[rgba(var(--accent-rgb),0.10)] border-[rgba(var(--accent-rgb),0.30)]' : 'bg-[var(--card)] border-[var(--stroke)]'} transition-colors duration-300`}>
      <div className={`text-[10px] font-semibold tracking-widest ${accent ? 'text-[var(--accent)]' : 'text-[var(--fg-1)]'} mb-2`}>
        {label}
      </div>
      <div className={`font-mono text-2xl font-bold ${accent ? 'text-[var(--accent)]' : 'text-[var(--fg-0)]'}`}>
        <span ref={valueRef}>{value}</span>
        {unit && <span className="text-sm ml-1 opacity-70">{unit}</span>}
      </div>
    </div>
  );
}
