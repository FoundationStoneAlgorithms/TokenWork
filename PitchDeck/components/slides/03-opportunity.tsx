"use client";

import { CircleArrowUp } from "lucide-react";
import { Slide } from "@/components/presentation/slide";
import { SectionLabel } from "@/components/presentation/section-label";
import { Reveal } from "@/components/presentation/reveal";
import { SourceLink } from "@/components/presentation/source-link";

type Stat = {
  label: string;
  from: string;
  to: string;
  period: string;
  multiplier: string;
  barPct: number;
  emphasis?: boolean;
};

const STATS: Stat[] = [
  {
    label: "Domestic market cap",
    from: "UGX 4.33tn",
    to: "UGX 21.77tn",
    period: "Jun 2021 → Mar 2026",
    multiplier: "5.0×",
    barPct: 72,
  },
  {
    label: "Funded investor accounts",
    from: "29,000",
    to: "220,000+",
    period: "2021 → 2026",
    multiplier: "7.5×",
    barPct: 86,
  },
  {
    label: "CIS assets under management",
    from: "UGX 731bn",
    to: "UGX 6.02tn",
    period: "2021 → 2026",
    multiplier: "8.2×",
    barPct: 94,
    emphasis: true,
  },
];

export default function OpportunitySlide() {
  return (
    <Slide ariaLabel="The opportunity — Uganda capital markets">
      <Reveal>
        <SectionLabel index="03" title="The Opportunity" />
      </Reveal>

      <Reveal delay={100}>
        <h2 className="mt-6 max-w-4xl font-display text-[clamp(2rem,4.3vw,3.5rem)] leading-[1.06] font-medium text-cream">
          Ugandans are already investing.{" "}
          <span className="text-emerald-accent">SMEs just can&apos;t reach them.</span>
        </h2>
      </Reveal>

      <Reveal delay={200}>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-fog md:text-base">
              Market figures from CMA Uganda, and the MTN and Airtel IPOs, show
              that local investors will put money to work. What is missing is a
              legal, usable path for SMEs to offer shares.
            </p>
            <p className="mt-2 font-mono text-[10px] tracking-wider text-smoke">
              CMA Uganda (Jul 2026): capital markets are &quot;another source of finance
              that remains largely untapped in Uganda&quot; —{" "}
              <SourceLink href="https://cmauganda.co.ug/2026/07/15/capital-markets-unlocking-ugandas-long-term-financing-potential-for-sustainable-economic-transformation/">
                Unlocking Long-Term Financing Potential
              </SourceLink>
            </p>
      </Reveal>

      <Reveal delay={320}>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {STATS.map((s) => (
            <div key={s.label} className="editorial-card rounded-none p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] tracking-[0.18em] text-smoke uppercase">
                  {s.label}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-none bg-ok-soft px-2 py-0.5 font-mono font-medium tabular-nums text-ok ${
                    s.emphasis ? "text-xs" : "text-[11px]"
                  }`}
                >
                  <CircleArrowUp className="size-3.5" />
                  {s.multiplier}
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-2.5">
                <span
                  className={`font-mono tabular-nums text-smoke line-through ${
                    s.emphasis ? "text-sm" : "text-xs"
                  }`}
                >
                  {s.from}
                </span>
                <span
                  className={`font-mono font-semibold tracking-tight tabular-nums text-cream ${
                    s.emphasis ? "text-[1.75rem]" : "text-2xl"
                  }`}
                >
                  {s.to}
                </span>
              </div>

              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-none bg-ink-soft">
                <div
                  className="h-full rounded-none bg-gradient-to-r from-gold to-gold-deep"
                  style={{ width: `${s.barPct}%` }}
                />
              </div>

              <div className="mt-3 font-mono text-[10px] text-smoke">{s.period}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 font-mono text-[10px] tracking-wider text-smoke">
          Market cap, investor accounts, and fund assets —{" "}
          <SourceLink href="https://cmauganda.co.ug/2026/07/15/capital-markets-unlocking-ugandas-long-term-financing-potential-for-sustainable-economic-transformation/">
            CMA Uganda, Jul 2026
          </SourceLink>
        </p>
      </Reveal>

      <Reveal delay={500}>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-none border border-gold-line bg-ok-soft/60 px-6 py-4">
          <p className="text-sm text-cream">
            Agriculture employs <span className="font-mono font-semibold">72%</span> of
            Uganda&apos;s labour force and contributes{" "}
            <span className="font-mono font-semibold">24.8%</span> of GDP — with no dedicated SME equity rail.
          </p>
          <span className="flex flex-wrap gap-x-2 font-mono text-[10px] tracking-wider text-fog uppercase">
            <SourceLink href="https://www.worldbank.org/en/country/uganda/overview">
              World Bank, Uganda overview
            </SourceLink>
            <SourceLink href="https://cmauganda.co.ug/2026/07/15/capital-markets-unlocking-ugandas-long-term-financing-potential-for-sustainable-economic-transformation/">
              CMA Uganda, Jul 2026
            </SourceLink>
          </span>
        </div>
      </Reveal>
    </Slide>
  );
}
