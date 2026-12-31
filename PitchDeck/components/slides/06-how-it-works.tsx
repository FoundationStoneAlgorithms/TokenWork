"use client";

import { Slide } from "@/components/presentation/slide";
import { SectionLabel } from "@/components/presentation/section-label";
import { Reveal } from "@/components/presentation/reveal";
import { Badge } from "@/components/ui/badge";

const STEPS = [
  {
    num: "01",
    title: "Prepare the legal papers",
    detail:
      "The business confirms who it is, shares its financials, and sets the terms and rights of the share offer.",
    who: "Issuer",
  },
  {
    num: "02",
    title: "An authorised reviewer decides",
    detail:
      "A qualified reviewer checks the offering and either approves it or sends it back.",
    who: "Reviewer",
  },
  {
    num: "03",
    title: "Eligible investors commit",
    detail:
      "Investors complete identity and suitability checks, read the disclosures, and commit to an allocation.",
    who: "Investor",
  },
  {
    num: "04",
    title: "Ownership is recorded",
    detail:
      "The holding is written to the ownership record. Later reports and company actions stay attached to that record.",
    who: "Record",
  },
];

export default function HowItWorksSlide() {
  return (
    <Slide ariaLabel="How it works — legal paperwork first">
      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionLabel index="06" title="How It Works" />
          <Badge variant="gold">MVP · Simulated flow on Solana Devnet</Badge>
        </div>
      </Reveal>

      <Reveal delay={100}>
        <h2 className="mt-6 font-display text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.06] font-medium text-cream">
          Legal paperwork first,{" "}
          <span className="text-emerald-accent">technology second.</span>
        </h2>
      </Reveal>

      <Reveal delay={180}>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-fog md:text-base">
          The current MVP walks this path with test data. Nothing in the demo
          is a live settlement or a legally effective share issue.
        </p>
      </Reveal>

      <Reveal delay={240}>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <div key={step.num} className="editorial-card rounded-none p-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex size-7 items-center justify-center rounded-none bg-ok-soft font-mono text-xs font-semibold text-gold-bright">
                  {step.num}
                </span>
                <span className="font-mono text-[9px] tracking-[0.2em] text-smoke uppercase">
                  {step.who}
                </span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-cream">{step.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-fog">{step.detail}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </Slide>
  );
}
