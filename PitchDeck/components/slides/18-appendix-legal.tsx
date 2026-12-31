"use client";

import { FileText, Gavel, ShieldCheck, Users } from "lucide-react";
import { Slide } from "@/components/presentation/slide";
import { SectionLabel } from "@/components/presentation/section-label";
import { Reveal } from "@/components/presentation/reveal";
import { SourceLink } from "@/components/presentation/source-link";
import { Badge } from "@/components/ui/badge";

const FRAMEWORK = [
  {
    icon: Gavel,
    title: "Regulatory framework",
    items: [
      {
        label: "CMA (Offer of Securities) Regulations 2025",
        href: "https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=Y9XcICWu9x793KBs0kDuNg,,",
      },
      {
        label: "CMA (Licensing and Approval) Regulations 2025",
        href: "https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=qwbi08pNmcU7NpJqN2F4Kw,,",
      },
      {
        label: "CMA (Conduct of Business) Regulations 2025",
        href: "https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=o18XUbqfA5DqtJroxzOeuQ,,",
      },
      {
        label: "Securities Central Depositories Act (Cap. 60)",
        href: "https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=KkU0Ky2Uo38o5ZbHJABuNA,,",
      },
      {
        label: "GSS Bond Guidelines (2026 public exposure)",
        href: "https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=3dW1360KJiqQqCXxIubLtQ,,",
      },
      {
        label: "ESG Disclosure Guidelines (2026 public exposure)",
        href: "https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=RoM5reUEq4Bog6WcIdtoaw,,",
      },
      {
        label: "Civil Penalties Regulations (2026 public exposure)",
        href: "https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=rkzY3LuqBE9R-QPh0IYmJA,,",
      },
    ],
  },
  {
    icon: ShieldCheck,
    title: "Compliance by design",
    items: [
      "Eligibility and suitability checks built-in",
      "Jurisdiction rules as product architecture",
      "Investor protection and disclosure workflows",
      "Auditable records for all material actions",
    ],
  },
  {
    icon: Users,
    title: "Licensed partner model",
    items: [
      "Platform operates through licensed intermediaries",
      "Custody via licensed CSDs",
      "Regulated placement and distribution partners",
      "Qualified legal counsel per jurisdiction",
    ],
  },
  {
    icon: FileText,
    title: "Open decisions (D1–D10)",
    items: [
      "D1 Instrument classification",
      "D2 Issuer, platform, placement, custody, payment roles",
      "D3 Company-law process for tokenized equity",
      "D4 Whether an SPV is required for asset-backed structures",
      "D5 Marketing and distribution by investor class",
      "D6 Payment, FX and stablecoin permissions",
      "D7 Tax treatment and reporting",
      "D8 Registry, identity, accounting and banking integrations",
      "D9 Willingness of SMEs, investors and institutions to adopt",
      "D10 Production hosting, custody and security architecture",
    ],
  },
];

export default function AppendixLegalSlide() {
  return (
    <Slide ariaLabel="Appendix — legal and regulatory framework">
      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionLabel index="A5" title="Appendix · Legal" />
          <Badge variant="outline">desk research · counsel pending</Badge>
        </div>
      </Reveal>

      <Reveal delay={100}>
        <h2 className="mt-6 font-display text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.06] font-medium text-cream">
          Compliance is{" "}
          <span className="text-emerald-accent">product architecture.</span>
        </h2>
      </Reveal>

      <Reveal delay={220}>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-fog md:text-base">
          Uganda&apos;s capital markets are governed by a comprehensive regulatory
          framework. We will operate through licensed partners. Ten open
          decisions (<span className="font-mono tabular-nums text-cream">D1–D10</span>) are tracked and require qualified counsel
          before any live issuance.
        </p>
      </Reveal>

      <Reveal delay={340}>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FRAMEWORK.map((block, i) => (
            <Reveal key={block.title} delay={340 + i * 100}>
              <div className="editorial-card h-full rounded-none p-5">
                <block.icon className="size-4 text-gold" strokeWidth={1.6} />
                <h3 className="mt-3 font-mono text-[11px] tracking-[0.2em] text-cream uppercase">
                  {block.title}
                </h3>
                <ul className="mt-3 flex flex-col gap-1.5">
                  {block.items.map((item) => (
                    <li key={typeof item === "string" ? item : item.label} className="text-xs leading-relaxed text-fog">
                      · {typeof item === "string" ? item : <SourceLink href={item.href}>{item.label}</SourceLink>}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </Reveal>

      <Reveal delay={760}>
        <p className="mt-6 text-center font-mono text-[9px] tracking-[0.26em] text-smoke uppercase">
          no live issuance before D1, D2, D3, D5, D7 are resolved by qualified counsel
        </p>
      </Reveal>
    </Slide>
  );
}
