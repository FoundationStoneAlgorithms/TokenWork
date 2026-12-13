"use client";

import { Slide } from "@/components/presentation/slide";
import { SectionLabel } from "@/components/presentation/section-label";
import { ResearchFormPanel } from "@/components/research/research-form";

export default function ResearchSlide() {
  return (
    <Slide ariaLabel="Market Research">
      <div className="flex h-full min-h-0 flex-col">
        <SectionLabel index="18" title="Market Research" />
        <div className="mt-5 h-[calc(100dvh-10rem)] min-h-0 flex-1 overflow-hidden border border-line bg-ink-soft/95">
          <ResearchFormPanel />
        </div>
      </div>
    </Slide>
  );
}
