"use client";

import { Scale, Shield, Zap } from "lucide-react";
import { Slide } from "@/components/presentation/slide";
import { SectionLabel } from "@/components/presentation/section-label";
import { Reveal } from "@/components/presentation/reveal";

const INSIGHTS = [
  {
    num: "01",
    icon: Scale,
    heading: "Rights before tokens",
    body:
      "A token is only a record. The investor's legal rights, the disclosures, and the ability to enforce them have to exist first.",
  },
  {
    num: "02",
    icon: Shield,
    heading: "Rules built into the product",
    body:
      "Who may invest, which country rules apply, and which licensed roles do what — these belong in the product itself.",
  },
  {
    num: "03",
    icon: Zap,
    heading: "A full path, not a minting tool",
    body:
      "TokenWork is not a service that prints tokens. It covers identity, the legal instrument, the raise, ownership, and later servicing.",
  },
];

export default function InsightSlide() {
  return (
    <Slide ariaLabel="The insight — enforceable rights">
      <Reveal>
        <SectionLabel index="04" title="The Insight" />
      </Reveal>

      <Reveal delay={100}>
        <div className="mt-6 border-l-2 border-gold pl-6">
          <h2 className="max-w-4xl font-display text-[clamp(1.9rem,4vw,3.3rem)] leading-[1.1] font-medium text-cream">
            Tokens don&apos;t fix this.{" "}
            <span className="text-emerald-accent">Enforceable rights do.</span>
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-fog md:text-base">
            Many tokenization projects create a token first and hope the legal
            rights catch up. We start the other way: the legal instrument and
            the compliance steps come first. The token is only the digital
            record of what already exists in law.
          </p>
        </div>
      </Reveal>

      <Reveal delay={280}>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {INSIGHTS.map((item, i) => (
            <Reveal key={item.heading} delay={280 + i * 110}>
              <div className="editorial-card h-full rounded-none p-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-gold">
                    {item.num}
                  </span>
                  <item.icon className="size-5 text-gold-deep" strokeWidth={1.6} />
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold text-cream">
                  {item.heading}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-fog">
                  {item.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </Reveal>
    </Slide>
  );
}
