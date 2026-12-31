"use client";

import {
  Building2,
  Handshake,
  Layers,
  LifeBuoy,
  Percent,
  Plug,
  Upload,
} from "lucide-react";
import { Slide } from "@/components/presentation/slide";
import { SectionLabel } from "@/components/presentation/section-label";
import { Reveal } from "@/components/presentation/reveal";
import { Badge } from "@/components/ui/badge";

const CUSTOMERS = [
  { icon: Building2, label: "SME issuers", note: "Businesses raising equity" },
  { icon: Layers, label: "Institutional investors", note: "Looking to diversify" },
  { icon: Handshake, label: "Financial institutions", note: "Plugging into the rails" },
  { icon: Percent, label: "Professional partners", note: "Legal, audit, and advisory" },
];

const REVENUE = [
  { icon: Upload, label: "Platform subscription", note: "Issuer and investor accounts" },
  { icon: Plug, label: "Transaction fees", note: "When an offering or allocation happens" },
  { icon: Layers, label: "API and white-label licensing", note: "For institutional partners" },
  { icon: LifeBuoy, label: "Professional services", note: "Onboarding and compliance support" },
];

export default function BusinessModelSlide() {
  return (
    <Slide ariaLabel="Business model — we earn when capital moves">
      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionLabel index="09" title="Business Model" />
          <Badge variant="outline">No fee numbers yet — pilot will set them</Badge>
        </div>
      </Reveal>

      <Reveal delay={100}>
        <h2 className="mt-6 font-display text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.06] font-medium text-cream">
          We earn{" "}
          <span className="text-emerald-accent">when capital moves.</span>
        </h2>
      </Reveal>

      <div className="mt-10 grid gap-6 lg:grid-cols-2 lg:gap-8">
        <Reveal delay={260}>
          <div className="editorial-card h-full rounded-none p-6">
            <div className="font-mono text-[10px] tracking-[0.26em] text-gold uppercase">
              Who we serve
            </div>
            <ul className="mt-5 flex flex-col divide-y divide-line">
              {CUSTOMERS.map((c) => (
                <li key={c.label} className="flex items-start gap-3.5 py-3">
                  <c.icon className="mt-0.5 size-4 shrink-0 text-fog" strokeWidth={1.5} />
                  <div>
                    <span className="text-sm text-cream">{c.label}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-fog">
                      {c.note}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal delay={360}>
          <div className="h-full rounded-none border border-gold-line bg-gold/[0.04] p-6">
            <div className="font-mono text-[10px] tracking-[0.26em] text-gold uppercase">
              How we expect to earn
            </div>
            <ul className="mt-5 flex flex-col divide-y divide-gold-line/60">
              {REVENUE.map((r) => (
                <li key={r.label} className="flex items-start gap-3.5 py-3">
                  <r.icon className="mt-0.5 size-4 shrink-0 text-gold" strokeWidth={1.5} />
                  <div>
                    <span className="text-sm text-cream">{r.label}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-fog">
                      {r.note}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>

      <Reveal delay={500}>
        <p className="mt-8 text-center text-[13px] leading-relaxed text-fog md:text-sm">
          Pricing stays open on purpose.{" "}
          <span className="text-cream">
            Packaging follows what the pilot teaches us.
          </span>
        </p>
      </Reveal>
    </Slide>
  );
}
