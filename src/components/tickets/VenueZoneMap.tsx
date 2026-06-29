"use client";

import { Info } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/cn";
import { MOCK_ZONES, Zone } from "./ticketData";

export function VenueZoneMap({
  selectedZone,
  onSelectZone,
}: {
  selectedZone: Zone | null;
  onSelectZone: (zone: Zone) => void;
}) {
  const [hoveredZone, setHoveredZone] = useState<Zone | null>(null);

  return (
    <div className="dx-hover-card relative w-full max-w-xl mx-auto rounded-[24px] border border-[var(--stroke)] bg-[var(--card)] p-6 backdrop-blur-md">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-mono font-bold uppercase text-[var(--fg-0)]">Zone Map</h3>
        {hoveredZone ? (
          <div className="hidden sm:flex items-center gap-2 text-xs text-[var(--fg-1)]">
            <Info className="w-3 h-3 text-[var(--accent)]" />
            {hoveredZone.name}
          </div>
        ) : null}
      </div>

      <div className="relative aspect-video w-full overflow-hidden rounded-[16px] bg-[var(--bg-0)] border border-[var(--stroke)]">
        <svg viewBox="0 0 500 400" className="absolute inset-0 w-full h-full pointer-events-none opacity-50" preserveAspectRatio="xMidYMid meet">
          <path
            d="M 120 120 Q 250 50 380 120 T 380 280 Q 250 350 120 280 T 120 120"
            fill="none"
            stroke="var(--fg-0)"
            strokeWidth="20"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="opacity-20"
          />
          <rect x="230" y="70" width="40" height="20" fill="var(--accent)" opacity="0.5" />
          <text x="250" y="60" fill="var(--fg-0)" fontSize="10" textAnchor="middle" className="font-mono opacity-50">
            START
          </text>
        </svg>

        <svg viewBox="0 0 500 400" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
          {MOCK_ZONES.map((zone) => {
            const isSelected = selectedZone?.id === zone.id;
            const isHovered = hoveredZone?.id === zone.id;

            return (
              <g
                key={zone.id}
                onClick={() => zone.isAvailable && onSelectZone(zone)}
                onMouseEnter={() => setHoveredZone(zone)}
                onMouseLeave={() => setHoveredZone(null)}
                className={cn("transition-all duration-300", zone.isAvailable ? "cursor-pointer" : "cursor-not-allowed opacity-40")}
                data-cursor-text={zone.isAvailable ? (isSelected ? "SELECTED" : "SELECT") : "SOLD OUT"}
              >
                <path
                  d={zone.svgPath}
                  fill={isSelected ? "rgba(var(--accent-rgb), 0.4)" : isHovered && zone.isAvailable ? "rgba(var(--accent-rgb), 0.15)" : "rgba(var(--accent-rgb), 0.05)"}
                  stroke={isSelected ? "var(--accent)" : isHovered && zone.isAvailable ? "var(--fg-0)" : "rgba(var(--accent-rgb),0.22)"}
                  strokeWidth={isSelected || isHovered ? "2" : "1"}
                  className="transition-all duration-300 drop-shadow-lg"
                />

                <circle
                  cx={zone.centerPos.x}
                  cy={zone.centerPos.y - 15}
                  r="12"
                  fill={isSelected ? "var(--accent)" : "var(--bg-0)"}
                  stroke={isSelected ? "var(--fg-0)" : "rgba(var(--accent-rgb),0.3)"}
                />
                <text x={zone.centerPos.x} y={zone.centerPos.y - 11} fill="var(--fg-0)" fontSize="10" textAnchor="middle" className="font-mono font-bold pointer-events-none">
                  {zone.id.includes("general") ? "G" : zone.id.includes("vip") ? "V" : "S"}
                </text>

                <text
                  x={zone.centerPos.x}
                  y={zone.centerPos.y + 10}
                  fill={isSelected ? "var(--fg-0)" : "var(--fg-1)"}
                  fontSize="12"
                  textAnchor="middle"
                  className="font-sans font-medium pointer-events-none drop-shadow-md"
                >
                  {zone.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-[var(--fg-1)]">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-[var(--glass)] border border-[var(--stroke)]" /> Available
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-[rgba(var(--accent-rgb),0.40)] border border-[var(--accent)]" /> Selected
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-[var(--glass)] border border-[var(--stroke)] opacity-40" /> Sold Out
        </div>
      </div>
    </div>
  );
}
