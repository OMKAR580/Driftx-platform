"use client";

import { useState } from "react";

const modes = [
  {
    id: "campus",
    label: "Campus Fest",
    rows: [
      ["Title Slot", "Yes", "Yes", "Yes"],
      ["Track Branding", "Basic", "Enhanced", "Full takeover"],
      ["Creator Content", "2 edits", "6 edits", "15+ edits"],
      ["Engagement Zones", "1", "2", "4+"],
    ],
  },
  {
    id: "brand",
    label: "Brand Activation",
    rows: [
      ["Brand Visibility", "Moderate", "High", "Dominant"],
      ["Lead Capture Hooks", "Basic", "Advanced", "Advanced + CRM"],
      ["On-ground Integrations", "2", "4", "8+"],
      ["Performance Reporting", "Summary", "Detailed", "Executive dashboard"],
    ],
  },
  {
    id: "tour",
    label: "City Tour",
    rows: [
      ["City Count", "2", "5", "10+"],
      ["Consistency Control", "Standard", "Managed", "Enterprise-ready"],
      ["Amplification Cycle", "Local", "Regional", "National"],
      ["Commercial ROI Format", "Basic", "Pro", "Board-level"],
    ],
  },
];

export function SponsorComparator() {
  const [mode, setMode] = useState(modes[0]);
  return (
    <div className="dx-hover-card rounded-[26px] border border-white/10 bg-white/[0.04] p-5">
      <div className="flex flex-wrap gap-2">
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m)}
            className={`rounded-full border px-3 py-2 text-sm transition ${mode.id === m.id ? "border-white/25 bg-white/10 text-white" : "border-white/10 text-white/70 hover:bg-white/[0.06]"}`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="mt-4 overflow-hidden rounded-2xl border border-white/10">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-white/[0.04] text-white/70">
            <tr>
              <th className="p-3 text-left">Feature</th>
              <th className="p-3 text-left">Starter</th>
              <th className="p-3 text-left">Growth</th>
              <th className="p-3 text-left">Dominance</th>
            </tr>
          </thead>
          <tbody>
            {mode.rows.map((r) => (
              <tr key={r[0]} className="dx-glow-row border-t border-white/10 text-white/80">
                <td className="p-3 text-white">{r[0]}</td>
                <td className="p-3">{r[1]}</td>
                <td className="p-3">{r[2]}</td>
                <td className="p-3 text-[var(--accent)]">{r[3]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

