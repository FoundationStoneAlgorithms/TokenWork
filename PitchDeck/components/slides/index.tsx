import type { SlideMeta } from "@/components/presentation/presentation";
import CoverSlide from "./01-cover";
import ProblemSlide from "./02-problem";
import OpportunitySlide from "./03-opportunity";
import InsightSlide from "./04-insight";
import SolutionSlide from "./05-solution";
import HowItWorksSlide from "./06-how-it-works";
import TrustSlide from "./07-trust";
import FirstCustomersSlide from "./08-first-customers";
import BusinessModelSlide from "./09-business-model";
import WhyNowSlide from "./10-why-now";
import RoadmapSlide from "./11-roadmap";
import TeamSlide from "./12-team";
import AskCloseSlide from "./13-ask-close";
import AppendixSourcesSlide from "./14-appendix-sources";
import AppendixTechnologySlide from "./15-appendix-technology";
import AppendixAISlide from "./16-appendix-ai";
import AppendixMVPSlide from "./17-appendix-mvp";
import AppendixLegalSlide from "./18-appendix-legal";
import ResearchSlide from "./19-research";

export const slideIds = [
  "cover",
  "problem",
  "opportunity",
  "insight",
  "solution",
  "how-it-works",
  "trust",
  "first-customers",
  "business-model",
  "why-now",
  "roadmap",
  "team",
  "the-ask",
  "appendix-sources",
  "appendix-technology",
  "appendix-ai",
  "appendix-mvp",
  "appendix-legal",
  "research",
] as const;

export const slides: SlideMeta[] = [
  { id: "cover", num: "01", title: "Cover", component: () => <CoverSlide /> },
  { id: "problem", num: "02", title: "The Problem", component: () => <ProblemSlide /> },
  { id: "opportunity", num: "03", title: "The Opportunity", component: () => <OpportunitySlide /> },
  { id: "insight", num: "04", title: "The Insight", component: () => <InsightSlide /> },
  { id: "solution", num: "05", title: "The Solution", component: () => <SolutionSlide /> },
  { id: "how-it-works", num: "06", title: "How It Works", component: () => <HowItWorksSlide /> },
  { id: "trust", num: "07", title: "Trust", component: () => <TrustSlide /> },
  { id: "first-customers", num: "08", title: "First Customers", component: () => <FirstCustomersSlide /> },
  { id: "business-model", num: "09", title: "Business Model", component: () => <BusinessModelSlide /> },
  { id: "why-now", num: "10", title: "Why Now", component: () => <WhyNowSlide /> },
  { id: "roadmap", num: "11", title: "Roadmap", component: () => <RoadmapSlide /> },
  { id: "team", num: "12", title: "Team", component: () => <TeamSlide /> },
  { id: "the-ask", num: "13", title: "The Ask", component: () => <AskCloseSlide /> },
  { id: "appendix-sources", num: "A1", title: "Appendix · Sources", component: () => <AppendixSourcesSlide /> },
  { id: "appendix-technology", num: "A2", title: "Appendix · Technology", component: () => <AppendixTechnologySlide /> },
  { id: "appendix-ai", num: "A3", title: "Appendix · AI Guardrails", component: () => <AppendixAISlide /> },
  { id: "appendix-mvp", num: "A4", title: "Appendix · MVP Criteria", component: () => <AppendixMVPSlide /> },
  { id: "appendix-legal", num: "A5", title: "Appendix · Legal", component: () => <AppendixLegalSlide /> },
  { id: "research", num: "A6", title: "Appendix · Research", component: () => <ResearchSlide /> },
];
