"use client";

import { FileText, Globe, Landmark } from "lucide-react";
import { Slide } from "@/components/presentation/slide";
import { SectionLabel } from "@/components/presentation/section-label";
import { Reveal } from "@/components/presentation/reveal";

const SOURCES = [
  {
    icon: FileText,
    heading: "What the regulator says",
    body:
      "\u201CBank loans are often short-term, expensive, and require substantial collateral.\u201D \u201CAnother source of finance that remains largely untapped in Uganda: the capital markets.\u201D",
    caption: "CMA Uganda, Beyond Coffee and Gold — Jul 2026",
  },
  {
    icon: Landmark,
    heading: "What the regulator is doing",
    body:
      "The CMA (Offer of Securities) and (Licensing and Approval) Regulations 2025 are live, and 2026 public-exposure drafts — GSS Bond Guidelines, ESG Disclosure Guidelines, Civil Penalties Regulations — are open for public comment.",
    caption: "CMA draft laws — public exposure 2026",
  },
  {
    icon: Globe,
    heading: "What others document",
    body:
      "GROW (2025): 2.57M Ugandan enterprises, 25% with formal credit access. The same diagnosis crosses borders: as far back as 2010, the DG of Nigeria's SEC described African finance as bank-dominated and called for developed capital markets.",
    caption: "GROW / MGLSD 2025 · A. Oteh, SEC Nigeria (2010), CMA research library",
  },
];

export default function ValidationSlide() {
  return (
    <Slide ariaLabel="Independently documented — third-party validation">
      <Reveal>
        <SectionLabel index="04" title="Independently Documented" />
      </Reveal>

      <Reveal delay={100}>
        <h2 className="mt-6 max-w-4xl font-display text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.06] font-medium text-cream">
          The gap is{" "}
          <span className="text-emerald-accent">on public record.</span>
        </h2>
      </Reveal>

      <Reveal delay={200}>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-fog md:text-base">
          Uganda&apos;s own regulator describes the problem this platform is
          built to solve — in its own publications, this year.
        </p>
      </Reveal>

      <Reveal delay={320}>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {SOURCES.map((s) => (
            <div key={s.heading} className="editorial-card h-full rounded-none p-6">
              <div className="flex items-center justify-between">
                <s.icon className="size-5 text-gold" strokeWidth={1.6} />
              </div>
              <h3 className="mt-4 font-mono text-[11px] tracking-[0.2em] text-cream uppercase">
                {s.heading}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-fog">{s.body}</p>
              <p className="mt-4 font-mono text-[10px] tracking-wider text-smoke">
                {s.caption}
              </p>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal delay={560}>
        <p className="mt-8 text-center font-mono text-[9px] tracking-[0.26em] text-smoke uppercase">
          every claim on this deck traces to a linked public source
        </p>
      </Reveal>
    </Slide>
  );
}
