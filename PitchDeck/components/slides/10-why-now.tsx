"use client";

import { Clock, Globe, Landmark, Zap } from "lucide-react";
import { Slide } from "@/components/presentation/slide";
import { SectionLabel } from "@/components/presentation/section-label";
import { Reveal } from "@/components/presentation/reveal";
import { SourceLink } from "@/components/presentation/source-link";

const REASONS = [
  {
    icon: Landmark,
    heading: "The 2025 rules are live",
    body: "CMA Uganda's Offer of Securities Regulations 2025 and Licensing and Approval Regulations 2025 give a clearer rulebook for structured offers. The Regulatory Sandbox, launched in October 2025, is the supervised path for new products.",
    sources: [
      {
        label: "Offer of Securities Regulations 2025",
        href: "https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=Y9XcICWu9x793KBs0kDuNg,,",
      },
      {
        label: "Licensing and Approval Regulations 2025",
        href: "https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=qwbi08pNmcU7NpJqN2F4Kw,,",
      },
      {
        label: "Sandbox launch, Oct 2025",
        href: "https://cmauganda.co.ug/2025/10/08/cma-launches-regulatory-sandbox-to-accelerate-fintech-innovation/",
      },
    ],
  },
  {
    icon: Globe,
    heading: "Investors are already here",
    body: "Market cap grew 5×, funded investor accounts 7.5×, and fund assets 8.2× in about five years. The MTN and Airtel IPOs showed local appetite. The capital is there.",
    sources: [{
      label: "CMA, Unlocking Long-Term Financing Potential",
      href: "https://cmauganda.co.ug/2026/07/15/capital-markets-unlocking-ugandas-long-term-financing-potential-for-sustainable-economic-transformation/",
    }],
  },
  {
    icon: Zap,
    heading: "The rails can carry this now",
    body: "Solana's speed and low cost make on-chain ownership records practical. Rust's safety properties match what financial infrastructure needs.",
    sources: [
      { label: "Solana transaction documentation", href: "https://solana.com/docs/core/transactions" },
      { label: "Solana fee documentation", href: "https://solana.com/docs/core/fees" },
      { label: "Rust ownership and memory-safety guarantees", href: "https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html" },
    ],
  },
  {
    icon: Clock,
    heading: "SME finance is a stated priority",
    body: "CMA's 2026 publications treat SME access to capital as a national markets priority, and 2026 drafts show the rulebook is still being filled in. The opening is for those who build it properly.",
    sources: [
      { label: "CMA, Beyond Coffee and Gold", href: "https://cmauganda.co.ug/2026/07/06/beyond-coffee-and-gold-how-capital-markets-can-power-ugandas-export-revolution/" },
      {
        label: "GSS Bond Guidelines (2026 exposure)",
        href: "https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=3dW1360KJiqQqCXxIubLtQ,,",
      },
      {
        label: "ESG Disclosure Guidelines (2026 exposure)",
        href: "https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=RoM5reUEq4Bog6WcIdtoaw,,",
      },
      {
        label: "Civil Penalties Regulations (2026 exposure)",
        href: "https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=rkzY3LuqBE9R-QPh0IYmJA,,",
      },
    ],
  },
];

export default function WhyNowSlide() {
  return (
    <Slide ariaLabel="Why now — rules, investors, and rails">
      <Reveal>
        <SectionLabel index="10" title="Why Now" />
      </Reveal>

      <Reveal delay={100}>
        <h2 className="mt-6 font-display text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.06] font-medium text-cream">
          The rules, the investors and the rails{" "}
          <span className="text-emerald-accent">arrived at once.</span>
        </h2>
      </Reveal>

      <Reveal delay={250}>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {REASONS.map((r, i) => (
            <Reveal key={r.heading} delay={250 + i * 110}>
              <div className="editorial-card h-full rounded-none p-6">
                <r.icon className="size-5 text-gold" strokeWidth={1.6} />
                <h3 className="mt-4 font-display text-lg font-medium leading-snug text-cream">
                  {r.heading}
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed text-fog md:text-sm">{r.body}</p>
                {r.sources && <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] tracking-wider text-smoke">
                  {r.sources.map((source) => (
                    <SourceLink key={source.href} href={source.href}>{source.label}</SourceLink>
                  ))}
                </p>}
              </div>
            </Reveal>
          ))}
        </div>
      </Reveal>
    </Slide>
  );
}
