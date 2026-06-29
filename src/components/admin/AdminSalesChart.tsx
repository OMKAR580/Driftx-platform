"use client";

import { useMemo, useState } from "react";
import { BarChart3, IndianRupee, LineChart, TicketCheck } from "lucide-react";

import { cn } from "@/lib/cn";

export type SalesPoint = {
  date: string;
  label: string;
  revenue: number;
  tickets: number;
  orders: number;
};

type MetricMode = "revenue" | "tickets";

function formatINR(value: number) {
  return `INR ${value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

function compactNumber(value: number) {
  return value.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

function getPointValue(point: SalesPoint, mode: MetricMode) {
  return mode === "revenue" ? point.revenue : point.tickets;
}

function getDisplayValue(point: SalesPoint, mode: MetricMode) {
  return mode === "revenue" ? formatINR(point.revenue) : `${compactNumber(point.tickets)} tickets`;
}

export function AdminSalesChart({
  data,
  totalRevenue,
  totalTickets,
  revenueDelta,
}: {
  data: SalesPoint[];
  totalRevenue: number;
  totalTickets: number;
  revenueDelta: number;
}) {
  const [mode, setMode] = useState<MetricMode>("revenue");
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, data.length - 1));

  const chart = useMemo(() => {
    const width = 920;
    const height = 320;
    const pad = { top: 26, right: 26, bottom: 46, left: 56 };
    const innerWidth = width - pad.left - pad.right;
    const innerHeight = height - pad.top - pad.bottom;
    const values = data.map((point) => getPointValue(point, mode));
    const maxValue = Math.max(...values, 1);
    const step = data.length > 1 ? innerWidth / (data.length - 1) : innerWidth;

    const points = data.map((point, index) => {
      const value = getPointValue(point, mode);
      const x = pad.left + (data.length > 1 ? index * step : innerWidth / 2);
      const y = pad.top + innerHeight - (value / maxValue) * innerHeight;
      return { ...point, value, x, y };
    });

    const linePath = points
      .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
      .join(" ");

    const areaPath = points.length
      ? `${linePath} L ${points.at(-1)?.x ?? pad.left} ${pad.top + innerHeight} L ${points[0].x} ${pad.top + innerHeight} Z`
      : "";

    return { width, height, pad, innerHeight, maxValue, points, linePath, areaPath };
  }, [data, mode]);

  const activePoint = chart.points[activeIndex] ?? chart.points.at(-1);
  const empty = data.every((point) => point.revenue === 0 && point.tickets === 0);
  const deltaLabel = revenueDelta > 0 ? `+${revenueDelta.toFixed(1)}%` : `${revenueDelta.toFixed(1)}%`;

  return (
    <section className="overflow-hidden rounded-[24px] border border-white/10 bg-[#07100e]/90 shadow-[0_24px_90px_rgba(0,0,0,0.46)]">
      <div className="flex flex-col gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--accent)]">
            Sales Graph
          </div>
          <h2 className="mt-2 font-mono text-2xl leading-tight text-white">Revenue and ticket velocity</h2>
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-white/56">
            <span className="rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5">
              {formatINR(totalRevenue)} paid
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5">
              {compactNumber(totalTickets)} tickets
            </span>
            <span
              className={cn(
                "rounded-full border px-3 py-1.5",
                revenueDelta >= 0
                  ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-200"
                  : "border-rose-400/20 bg-rose-400/10 text-rose-200",
              )}
            >
              {deltaLabel} vs prior 14d
            </span>
          </div>
        </div>

        <div className="inline-flex rounded-full border border-white/10 bg-black/24 p-1">
          <button
            type="button"
            onClick={() => setMode("revenue")}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition",
              mode === "revenue" ? "bg-white text-black" : "text-white/62 hover:text-white",
            )}
          >
            <IndianRupee className="h-4 w-4" />
            Revenue
          </button>
          <button
            type="button"
            onClick={() => setMode("tickets")}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition",
              mode === "tickets" ? "bg-white text-black" : "text-white/62 hover:text-white",
            )}
          >
            <TicketCheck className="h-4 w-4" />
            Tickets
          </button>
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="relative min-h-[360px] p-4 sm:p-5">
          <svg
            viewBox={`0 0 ${chart.width} ${chart.height}`}
            role="img"
            aria-label="Fourteen day sales chart"
            className="h-full min-h-[320px] w-full overflow-visible"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="sales-area" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="rgb(var(--accent-rgb))" stopOpacity="0.34" />
                <stop offset="100%" stopColor="rgb(var(--accent-rgb))" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="sales-line" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="rgb(var(--accent-rgb))" />
                <stop offset="54%" stopColor="rgb(var(--gold-rgb))" />
                <stop offset="100%" stopColor="rgb(var(--accent-rgb))" />
              </linearGradient>
            </defs>

            {[0, 1, 2, 3].map((line) => {
              const y = chart.pad.top + (chart.innerHeight / 3) * line;
              return (
                <line
                  key={line}
                  x1={chart.pad.left}
                  x2={chart.width - chart.pad.right}
                  y1={y}
                  y2={y}
                  stroke="rgba(255,255,255,0.08)"
                  strokeDasharray="8 10"
                />
              );
            })}

            {chart.points.map((point, index) => {
              const barHeight = Math.max(4, (point.value / chart.maxValue) * chart.innerHeight);
              return (
                <rect
                  key={`${point.date}-bar`}
                  x={point.x - 12}
                  y={chart.pad.top + chart.innerHeight - barHeight}
                  width="24"
                  height={barHeight}
                  rx="8"
                  fill={index === activeIndex ? "rgba(var(--gold-rgb),0.34)" : "rgba(var(--accent-rgb),0.14)"}
                  onMouseEnter={() => setActiveIndex(index)}
                />
              );
            })}

            {chart.areaPath ? <path d={chart.areaPath} fill="url(#sales-area)" /> : null}
            {chart.linePath ? (
              <path
                d={chart.linePath}
                fill="none"
                stroke="url(#sales-line)"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="4"
              />
            ) : null}

            {chart.points.map((point, index) => (
              <g
                key={point.date}
                role="button"
                tabIndex={0}
                aria-label={`${point.label}: ${getDisplayValue(point, mode)}`}
                onFocus={() => setActiveIndex(index)}
                onMouseEnter={() => setActiveIndex(index)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setActiveIndex(index);
                  }
                }}
              >
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={index === activeIndex ? 8 : 5}
                  fill={index === activeIndex ? "rgb(var(--gold-rgb))" : "rgb(var(--accent-rgb))"}
                  stroke="#07100e"
                  strokeWidth="3"
                />
                <rect
                  x={point.x - 24}
                  y={chart.pad.top}
                  width="48"
                  height={chart.innerHeight}
                  fill="transparent"
                />
              </g>
            ))}

            {chart.points.map((point, index) =>
              index % 3 === 0 || index === chart.points.length - 1 ? (
                <text
                  key={`${point.date}-label`}
                  x={point.x}
                  y={chart.height - 14}
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.45)"
                  fontSize="18"
                  fontFamily="Inter, Segoe UI, sans-serif"
                >
                  {point.label}
                </text>
              ) : null,
            )}
          </svg>

          {empty ? (
            <div className="pointer-events-none absolute inset-5 flex items-center justify-center rounded-[20px] border border-white/10 bg-black/42 text-center backdrop-blur-sm">
              <div>
                <BarChart3 className="mx-auto h-8 w-8 text-[var(--accent)]" />
                <div className="mt-3 font-mono text-lg text-white">No paid sales yet</div>
                <div className="mt-1 text-sm text-white/54">Confirmed payments will appear here.</div>
              </div>
            </div>
          ) : null}
        </div>

        <aside className="border-t border-white/10 p-5 lg:border-l lg:border-t-0">
          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">
            Selected Day
          </div>
          <div className="mt-3 font-mono text-2xl text-white">{activePoint?.label ?? "--"}</div>
          <div className="mt-6 divide-y divide-white/10">
            <div className="pb-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/42">
                <LineChart className="h-4 w-4 text-[var(--accent)]" />
                {mode === "revenue" ? "Revenue" : "Tickets"}
              </div>
              <div className="mt-3 font-mono text-2xl text-white">
                {activePoint ? getDisplayValue(activePoint, mode) : "--"}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 py-5">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Orders</div>
                <div className="mt-2 font-mono text-xl text-white">{activePoint?.orders ?? 0}</div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Tickets</div>
                <div className="mt-2 font-mono text-xl text-white">{activePoint?.tickets ?? 0}</div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}


