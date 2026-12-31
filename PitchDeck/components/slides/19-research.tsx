"use client";

import { Slide } from "@/components/presentation/slide";
import { SectionLabel } from "@/components/presentation/section-label";
import { Reveal } from "@/components/presentation/reveal";
import { ResearchFormPanel } from "@/components/research/research-form";

export default function ResearchSlide() {
  return (
    <Slide ariaLabel="Appendix — Market Research">
      <div className="w-full">
        <Reveal>
          <SectionLabel index="A6" title="Appendix · Market Research" />
        </Reveal>
        <Reveal delay={100}>
          <div className="mt-8">
            <ResearchFormPanel />
          </div>
        </Reveal>
      </div>
    </Slide>
  );
}
