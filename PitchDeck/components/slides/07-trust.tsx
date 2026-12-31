"use client";

import { Bot, Landmark, ShieldCheck } from "lucide-react";
import { Slide } from "@/components/presentation/slide";
import { SectionLabel } from "@/components/presentation/section-label";
import { Reveal } from "@/components/presentation/reveal";
import { SourceLink } from "@/components/presentation/source-link";
import { Badge } from "@/components/ui/badge";

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "Licensed partners do the regulated work",
    body: "TokenWork is built to operate through licensed intermediaries. Custody sits with licensed central securities depositories. Placement and distribution go through regulated partners, with qualified counsel in each market.",
  },
  {
    icon: Bot,
    title: "Agents assist. People and systems decide.",
    body: "AI agents can guide onboarding, extract figures, and prepare review packs. They cannot approve an issuer, certify a valuation, or move money. Deterministic systems and authorised people make those calls.",
  },
  {
    icon: Landmark,
    title: "The CMA sandbox is the route in",
    body: "CMA Uganda launched a Regulatory Sandbox in October 2025 so new products can be tested under supervision. We plan to apply through that route, with counsel, before any live issuance.",
    sources: [
      {
        label: "CMA Regulatory Sandbox",
        href: "https://cmauganda.co.ug/regulatory-sandbox",
      },
      {
        label: "Sandbox launch, Oct 2025",
        href: "https://cmauganda.co.ug/2025/10/08/cma-launches-regulatory-sandbox-to-accelerate-fintech-innovation/",
      },
    ],
  },
];

export default function TrustSlide() {
  return (
    <Slide ariaLabel="Trust — built to be approved">
      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionLabel index="07" title="Trust" />
          <Badge variant="outline">Licensed partners · supervised testing</Badge>
        </div>
      </Reveal>

      <Reveal delay={100}>
        <h2 className="mt-6 max-w-4xl font-display text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.06] font-medium text-cream">
          Built to be approved,{" "}
          <span className="text-emerald-accent">not to dodge approval.</span>
        </h2>
      </Reveal>

      <Reveal delay={200}>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-fog md:text-base">
          Investors, licensed partners, and the regulator need the same thing:
          a clear account of who decides, who holds the assets, and how a new
          product is allowed to go live.
        </p>
      </Reveal>

      <Reveal delay={320}>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <div key={pillar.title} className="editorial-card flex h-full flex-col rounded-none p-6">
              <pillar.icon className="size-5 text-gold" strokeWidth={1.6} />
              <h3 className="mt-4 font-display text-lg font-semibold text-cream">
                {pillar.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-fog">{pillar.body}</p>
              {pillar.sources && (
                <p className="mt-4 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] tracking-wider text-smoke">
                  {pillar.sources.map((source) => (
                    <SourceLink key={source.href} href={source.href}>
                      {source.label}
                    </SourceLink>
                  ))}
                </p>
              )}
            </div>
          ))}
        </div>
      </Reveal>
    </Slide>
  );
}
