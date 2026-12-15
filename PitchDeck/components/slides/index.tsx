import type { SlideMeta } from "@/components/presentation/presentation";
import CoverSlide from "./01-cover";
import ProblemSlide from "./02-problem";
import OpportunitySlide from "./03-opportunity";
import ValidationSlide from "./04-validation";
import InsightSlide from "./05-insight";
import SolutionSlide from "./06-solution";
import HowItWorksSlide from "./07-how-it-works";
import AIAgentsSlide from "./08-ai-agents";
import TargetMarketSlide from "./09-target-market";
import LegalSlide from "./10-legal";
import TechnologySlide from "./11-technology";
import MVPSlide from "./12-mvp";
import BusinessModelSlide from "./13-business-model";
import WhyNowSlide from "./14-why-now";
import RoadmapSlide from "./15-roadmap";
import TheAskSlide from "./16-the-ask";
import ClosingSlide from "./17-closing";
import ResearchSlide from "./18-research";

export const slideIds = [
  "cover",
  "problem",
  "opportunity",
  "validation",
  "insight",
  "solution",
  "how-it-works",
  "ai-agents",
  "target-market",
  "legal",
  "technology",
  "mvp",
  "business-model",
  "why-now",
  "roadmap",
  "the-ask",
  "closing",
  "research",
] as const;

export const slides: SlideMeta[] = [
  { id: "cover", num: "01", title: "Cover", component: () => <CoverSlide /> },
  { id: "problem", num: "02", title: "The Problem", component: () => <ProblemSlide /> },
  { id: "opportunity", num: "03", title: "The Opportunity", component: () => <OpportunitySlide /> },
  { id: "validation", num: "04", title: "Independently Documented", component: () => <ValidationSlide /> },
  { id: "insight", num: "05", title: "The Insight", component: () => <InsightSlide /> },
  { id: "solution", num: "06", title: "The Solution", component: () => <SolutionSlide /> },
  { id: "how-it-works", num: "07", title: "How It Works", component: () => <HowItWorksSlide /> },
  { id: "ai-agents", num: "08", title: "AI Agents", component: () => <AIAgentsSlide /> },
  { id: "target-market", num: "09", title: "Target Market", component: () => <TargetMarketSlide /> },
  { id: "legal", num: "10", title: "Legal & Regulatory", component: () => <LegalSlide /> },
  { id: "technology", num: "11", title: "Technology", component: () => <TechnologySlide /> },
  { id: "mvp", num: "12", title: "MVP", component: () => <MVPSlide /> },
  { id: "business-model", num: "13", title: "Business Model", component: () => <BusinessModelSlide /> },
  { id: "why-now", num: "14", title: "Why Now", component: () => <WhyNowSlide /> },
  { id: "roadmap", num: "15", title: "Roadmap", component: () => <RoadmapSlide /> },
  { id: "the-ask", num: "16", title: "The Ask", component: () => <TheAskSlide /> },
  { id: "closing", num: "17", title: "Closing", component: () => <ClosingSlide /> },
  { id: "research", num: "18", title: "Market Research", component: () => <ResearchSlide /> },
];
