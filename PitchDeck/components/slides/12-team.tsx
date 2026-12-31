"use client";

import { Slide } from "@/components/presentation/slide";
import { SectionLabel } from "@/components/presentation/section-label";
import { Reveal } from "@/components/presentation/reveal";
import { SourceLink } from "@/components/presentation/source-link";
import { TWMark } from "@/components/brand/tw-mark";

export default function TeamSlide() {
  return (
    <Slide ariaLabel="Team — Foundation Stone Algorithms">
      <Reveal>
        <SectionLabel index="12" title="Team" />
      </Reveal>

      <Reveal delay={100}>
        <h2 className="mt-6 max-w-4xl font-display text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.06] font-medium text-cream">
          Built by an intelligent-systems studio,{" "}
          <span className="text-emerald-accent">not a crypto shop.</span>
        </h2>
      </Reveal>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <Reveal delay={220}>
          <div className="editorial-card h-full rounded-none p-7">
            <p className="text-sm leading-relaxed text-fog md:text-base">
              Foundation Stone Algorithms builds custom software across mobile,
              web and desktop, powered by intelligent agents and shaped around
              how teams actually work.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-fog md:text-base">
              TokenWork is the studio&apos;s flagship product, built in Uganda
              for Ugandan businesses.
            </p>
            <p className="mt-6 font-mono text-[11px] tracking-wider text-gold-bright">
              <SourceLink href="https://www.foundationstonealgorithms.shop">
                foundationstonealgorithms.shop
              </SourceLink>
            </p>
          </div>
        </Reveal>

        <Reveal delay={320}>
          <div className="editorial-card h-full rounded-none border-gold-line/60 p-7">
            <TWMark className="size-14 text-gold-bright" />
            <div className="mt-6 font-mono text-[10px] tracking-[0.22em] text-smoke uppercase">
              Studio
            </div>
            <div className="mt-2 font-display text-xl font-medium text-cream">
              Foundation Stone Algorithms
            </div>
            <p className="mt-3 text-sm leading-relaxed text-fog">
              Custom software for real operating teams — mobile, web, and
              desktop — with intelligent agents where they help the work.
            </p>
          </div>
        </Reveal>
      </div>

      <Reveal delay={420}>
        <p className="mt-6 font-mono text-[10px] tracking-[0.08em] text-smoke">
          Foundation Stone Algorithms Limited · Company Registration No. 80042240898972
        </p>
      </Reveal>
    </Slide>
  );
}
