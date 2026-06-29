import { CheckCircle2 } from "lucide-react";

import type { PackageComparisonRow, PackageInsight } from "@/server/publicData";

function FeaturePill({ feature }: { feature: string }) {
  return (
    <span className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[var(--stroke)] bg-[var(--glass)] px-3 py-1 text-xs leading-5 text-[var(--fg-0)]">
      <CheckCircle2 className="h-3 w-3 shrink-0 text-[var(--accent)]" />
      <span>{feature}</span>
    </span>
  );
}

export function KartingPackages({
  packages,
  insights,
}: {
  packages: PackageComparisonRow[];
  insights: PackageInsight[];
}) {
  return (
    <section id="packages" className="py-16 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="max-w-3xl">
          <div className="text-xs font-semibold tracking-[0.22em] text-[var(--accent)]">
            LIVE PACKAGES / COMPARISON
          </div>
          <h2 className="mt-3 font-mono text-3xl tracking-normal text-[var(--fg-0)] sm:text-4xl">
            Tickets for students. Race days for organizations.
          </h2>
          <p className="mt-4 text-sm leading-7 text-[var(--fg-1)] sm:text-base">
            Student and race passes are grouped into clear DriftX packages, while pricing and
            availability still update from active admin events and ticket inventory.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:hidden">
          {packages.map((item) => (
            <article key={item.name} className="dx-hover-card rounded-[18px] border border-[var(--stroke)] bg-[var(--card)] p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-mono text-lg leading-tight text-[var(--fg-0)]">{item.name}</h3>
                  <p className="mt-1 text-sm leading-6 text-[var(--fg-1)]">{item.audience}</p>
                </div>
                <div className="shrink-0 text-right text-sm font-semibold text-[var(--accent)]">{item.price}</div>
              </div>
              <p className="mt-4 text-sm leading-6 text-[var(--fg-1)]">{item.bestFor}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {item.features.map((feature) => (
                  <FeaturePill key={feature} feature={feature} />
                ))}
              </div>
            </article>
          ))}
        </div>

        <div data-native-scroll="true" className="dx-hover-card mt-10 hidden overflow-x-auto overscroll-x-contain rounded-[22px] border border-[var(--stroke)] bg-[var(--card)] md:block [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <table className="w-full min-w-[820px] table-fixed border-collapse text-sm">
            <thead className="bg-[var(--card-strong)] text-left text-xs font-semibold tracking-[0.16em] text-[var(--fg-1)]">
              <tr>
                <th className="w-[18%] p-4">Package</th>
                <th className="w-[16%] p-4">Audience</th>
                <th className="w-[12%] p-4">Price</th>
                <th className="w-[20%] p-4">Best For</th>
                <th className="w-[34%] p-4">Included</th>
              </tr>
            </thead>
            <tbody>
              {packages.map((item) => (
                <tr key={item.name} className="dx-glow-row border-t border-[var(--stroke)] text-[var(--fg-1)]">
                  <td className="p-4 align-top font-mono text-[var(--fg-0)]">{item.name}</td>
                  <td className="p-4 align-top leading-6">{item.audience}</td>
                  <td className="p-4 align-top font-semibold text-[var(--accent)]">{item.price}</td>
                  <td className="p-4 align-top leading-6">{item.bestFor}</td>
                  <td className="p-4 align-top">
                    <div className="flex flex-wrap gap-2">
                      {item.features.map((feature) => (
                        <FeaturePill key={feature} feature={feature} />
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {insights.map((item) => (
            <div key={item.label} className="dx-hover-card rounded-[18px] border border-[var(--stroke)] bg-[var(--card)] p-5">
              <div className="flex items-start justify-between gap-4 text-sm">
                <span className="font-semibold text-[var(--fg-0)]">{item.label}</span>
                <span className="shrink-0 font-mono text-[var(--accent)]">{item.value}%</span>
              </div>
              <div className="mt-1 text-xs leading-5 text-[var(--fg-1)]">{item.detail}</div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--bg-2)]">
                <div
                  className="h-full rounded-full bg-[linear-gradient(90deg,var(--accent),var(--gold))]"
                  style={{ width: `${item.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
