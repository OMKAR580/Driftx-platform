import React, { useRef, useEffect } from "react";
import { TRACK_PATH_SVG } from "./simulationData";

interface DriftTrackMapProps {
  progress: number; // 0 to 1
  isDrifting: boolean;
  smokeLevel: number;
}

export function DriftTrackMap({ progress, isDrifting, smokeLevel }: DriftTrackMapProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const carRef = useRef<SVGGElement>(null);
  const smokeRef = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!pathRef.current || !carRef.current) return;

    const path = pathRef.current;
    const length = path.getTotalLength();

    // Calculate point on path based on progress
    const point = path.getPointAtLength(progress * length);

    // Calculate angle
    const pointAhead = path.getPointAtLength((progress * length + 1) % length);
    const angle = Math.atan2(pointAhead.y - point.y, pointAhead.x - point.x) * (180 / Math.PI);

    // Add extra rotation for drift effect
    const driftAngle = isDrifting ? 35 : 0; // Simulate car pointing inward/outward during drift

    const markerTransform = `translate(${point.x}, ${point.y}) rotate(${angle + driftAngle})`;
    carRef.current.setAttribute("transform", markerTransform);

    if (smokeRef.current) {
      smokeRef.current.setAttribute("transform", markerTransform);
      smokeRef.current.style.opacity = (smokeLevel / 100).toString();
    }
  }, [progress, isDrifting, smokeLevel]);

  return (
    <div className="dx-hover-card relative w-full aspect-square max-h-[600px] flex items-center justify-center p-8 rounded-[32px] border border-[var(--stroke)] bg-[var(--card)] shadow-[var(--shadow-soft)] overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 h-[74%] w-[74%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)] opacity-[0.018] blur-[80px]" />
      <div className="absolute left-[16%] top-[18%] h-[34%] w-[42%] rounded-full bg-[var(--gold)] opacity-[0.025] blur-[70px]" />

      {/* Grid */}
      <div className="absolute inset-0 opacity-[0.08] bg-[linear-gradient(rgba(var(--accent-rgb),0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(var(--accent-rgb),0.055)_1px,transparent_1px)] bg-[size:40px_40px]" />

      <svg viewBox="0 0 1000 1000" className="w-full h-full drop-shadow-[0_0_10px_rgba(var(--accent-rgb),0.24)]">
        {/* Track Outline Background */}
        <path
          d={TRACK_PATH_SVG}
          fill="none"
          stroke="rgba(var(--accent-rgb),0.075)"
          strokeWidth="60"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Track gold timing lane */}
        <path
          d={TRACK_PATH_SVG}
          fill="none"
          stroke="rgba(var(--gold-rgb),0.22)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Track Racing Line */}
        <path
          ref={pathRef}
          d={TRACK_PATH_SVG}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="6"
          strokeDasharray="20 10"
          className="opacity-55"
        />

        {/* Start/Finish Line */}
        <line x1="100" y1="470" x2="100" y2="530" stroke="var(--gold)" strokeWidth="10" strokeDasharray="10 10" />

        {/* Smoke Effect Container */}
        <g ref={smokeRef}>
          <circle cx="-32" cy="0" r="38" fill="rgba(var(--gold-rgb),0.14)" filter="blur(15px)" />
          <circle cx="-48" cy="10" r="48" fill="rgba(var(--accent-rgb),0.10)" filter="blur(20px)" />
        </g>

        {/* Car Marker */}
        <g ref={carRef}>
          {/* Outer glow */}
          <circle cx="0" cy="0" r="25" fill="rgba(var(--gold-rgb),0.28)" filter="blur(8px)" />
          {/* Car body (simple arrowhead for direction) */}
          <polygon points="-15,-10 15,0 -15,10 -10,0" fill="var(--fg-0)" />
          {/* Red tail light */}
          <circle cx="-15" cy="0" r="4" fill="var(--accent)" />
        </g>
      </svg>
    </div>
  );
}
