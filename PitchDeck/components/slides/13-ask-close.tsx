"use client";

import { Coins, FileSearch, MessageSquare, Rocket } from "lucide-react";
import { Slide } from "@/components/presentation/slide";
import { SectionLabel } from "@/components/presentation/section-label";
import { Reveal } from "@/components/presentation/reveal";
import { Badge } from "@/components/ui/badge";
import { GoldDivider } from "@/components/presentation/gold-divider";

const USES = [
  {
    icon: Rocket,
    label: "Build the Bridge (8 weeks)",
    amount: "$140,000",
    ugx: "UGX 608M",
    note: "Rust/Postgres backend, Solana integration, 3 AI agents, end-to-end simulated workflow",
    pct: 40,
  },
  {
    icon: FileSearch,
    label: "Legal & regulatory validation",
    amount: "$87,500",
    ugx: "UGX 380M",
    note: "Ugandan counsel for D1–D10, instrument classification, licensing map, CMA sandbox application",
    pct: 25,
  },
  {
    icon: MessageSquare,
    label: "Market & partner development",
    amount: "$70,000",
    ugx: "UGX 304M",
    note: "Design-partner outreach, investor discovery, institutional partner pipeline",
    pct: 20,
  },
  {
    icon: Coins,
    label: "Operations & contingency",
    amount: "$52,500",
    ugx: "UGX 228M",
    note: "Infrastructure, security review, advisors, 12-month runway",
    pct: 15,
  },
];

export default function AskCloseSlide() {
  return (
    <Slide ariaLabel="The ask — pre-seed round">
      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionLabel index="13" title="The Ask" />
          <Badge variant="outline">Pre-seed · $350,000 · 12 months</Badge>
        </div>
      </Reveal>

      <Reveal delay={100}>
        <h2 className="mt-5 max-w-5xl font-display text-[clamp(1.7rem,3.4vw,2.7rem)] leading-[1.08] font-medium text-cream">
          Raising $350,000 to build the Bridge, settle the legal questions,{" "}
          <span className="text-emerald-accent">and get pilot-ready.</span>
        </h2>
      </Reveal>

      <Reveal delay={180}>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-fog md:text-[15px]">
          A pre-seed round that funds 12 months: the 8-week MVP, qualified
          Ugandan counsel and the CMA sandbox application, and design
          partnerships with pilot issuers and investors.
        </p>
      </Reveal>

      <Reveal delay={260}>
        <div className="mt-5 flex flex-col gap-2.5">
          {USES.map((u) => (
            <div key={u.label} className="editorial-card flex items-center gap-4 rounded-none px-4 py-3">
              <u.icon className="size-5 shrink-0 text-gold" strokeWidth={1.6} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-sm font-medium text-cream">{u.label}</span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-gold-bright">
                    {u.pct}% · {u.amount} ({u.ugx})
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-fog">{u.note}</p>
              </div>
              <div className="hidden shrink-0 items-center md:flex">
                <div className="h-1.5 w-24 rounded-none bg-raise-2">
                  <div
                    className="h-full rounded-none bg-gradient-to-r from-gold-deep to-gold"
                    style={{ width: `${u.pct}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal delay={520}>
        <div className="mt-5 flex items-center justify-center gap-3">
          <span aria-hidden className="gold-hairline w-14" />
          <p className="font-mono text-[10px] tracking-[0.22em] text-smoke uppercase">
            UGX at 4,341 per USD, 31 Dec 2026
          </p>
          <span aria-hidden className="gold-hairline w-14" />
        </div>
      </Reveal>

      <Reveal delay={620}>
        <GoldDivider className="mx-auto mt-5 max-w-xs" />
        <p className="mx-auto mt-4 max-w-2xl text-center font-display text-lg leading-snug text-cream md:text-xl">
          Back the bridge between Ugandan savings and Ugandan businesses.
        </p>
      </Reveal>
    </Slide>
  );
}
