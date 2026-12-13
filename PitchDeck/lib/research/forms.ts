export type Audience = "founders" | "investors" | "counsel" | "partners";
export type Answer = string | string[] | number;
export type Answers = Record<string, Answer>;

type QuestionBase = { id: string; section: string; label: string };
export type Question = QuestionBase & (
  | { type: "text" | "long-text" | "email" | "phone"; maxLength: number }
  | { type: "choice" | "checkboxes"; options: readonly string[] }
  | { type: "scale"; minLabel: string; maxLabel: string }
);
export type ResearchForm = {
  key: Audience;
  title: string;
  heading: string;
  introduction: string;
  questions: readonly Question[];
};

export const surveyTitle = "TokenWork Uganda Market Research — SME, Investor & Partner Discovery";
export const introduction = [
  "TokenWork is conducting independent exploratory research to understand business financing needs, investor preferences, and institutional considerations. This survey is for neutral market research only and is not a securities offer, investment solicitation, or fundraising initiative.",
  "Participation is entirely voluntary. No investment offer, fundraising offer, or commitment is being made through this survey.",
  "Please do not submit any confidential documents, bank details, national ID numbers, passwords, or other sensitive personal information. Contact details (name, email, phone) are completely optional and follow-up consent is collected separately at the end.",
  "By proceeding, you consent to participate in this anonymous market research survey.",
] as const;
export const thankYou = "Thank you. Your responses are stored securely and will be summarised anonymously for this market research.";

const about = "About you";
const followUp = "Follow-up (optional)";
const financing = "Your financing experience";
const investing = "Your investment criteria";
const legal = "Regulatory analysis";
const partnering = "Your potential role";

function text(id: string, section: string, label: string, long = false): Question {
  return { id, section, label, type: long ? "long-text" : "text", maxLength: long ? 4000 : 200 };
}

function sharedQuestions(profile: string): Question[] {
  return [
    { id: "consent", section: about, label: "I consent to participate in this anonymous market research survey.", type: "checkboxes", options: ["I consent"] },
    text("respondent_code", about, "What code should we use to identify your responses? Choose any short code — do not use your name."),
    text("profile", about, profile),
    { id: "quote_allowed", section: about, label: "May we quote your answers anonymously in the research summary?", type: "choice", options: ["Yes", "No"] },
  ];
}

const contactQuestions: Question[] = [
  { id: "follow_up", section: followUp, label: "May we contact you for a follow-up?", type: "choice", options: ["Yes", "No"] },
  text("name", followUp, "Name"),
  { id: "email", section: followUp, label: "Email", type: "email", maxLength: 200 },
  { id: "phone", section: followUp, label: "Phone number", type: "phone", maxLength: 40 },
];

export const forms: readonly ResearchForm[] = [
  {
    key: "founders", title: "Founder or Issuer",
    heading: "Who this survey is for: Founders and Issuers",
    introduction: "You are receiving this survey because of your experience as a founder or issuer seeking finance in Uganda.",
    questions: [
      ...sharedQuestions("What sector are you in, and where are you based?"),
      text("capital_attempt", financing, "Tell us about your most recent attempt to raise capital — the amount, timeline, outcome, and the main blocker.", true),
      text("financing_options", financing, "Which financing options did you consider, and why were they accepted or rejected?", true),
      text("requested_documents", financing, "What documents, verification, or reporting did investors or institutions request?", true),
      text("workflow_trust", financing, "What would make a digital issuance workflow trustworthy enough for you to use?", true),
      { id: "records", section: financing, label: "Which of these records do you already have?", type: "checkboxes", options: ["business registration", "ownership evidence", "12-month bank statement", "6-month mobile-money statement", "GPS/LC1 location", "none of these"] },
      { id: "willingness", section: financing, label: "How willing would you be to test a simulated issuance workflow?", type: "scale", minLabel: "Not willing", maxLabel: "Very willing" },
      text("feedback_timing", financing, "When could you give feedback?"),
      ...contactQuestions,
    ],
  },
  {
    key: "investors", title: "Investor",
    heading: "Who this survey is for: Investors",
    introduction: "You are receiving this survey because of your perspective as an investor considering opportunities in Uganda.",
    questions: [
      ...sharedQuestions("What type of investor are you, and where are you based?"),
      text("investor_evidence", investing, "As an investor, what evidence, rights and exit terms would you require?", true),
      text("investor_eligibility", investing, "How do you view simulated investor eligibility for this kind of issuance?", true),
      { id: "willingness", section: investing, label: "How willing would you be to review and subscribe in a simulation?", type: "scale", minLabel: "Not willing", maxLabel: "Very willing" },
      ...contactQuestions,
    ],
  },
  {
    key: "counsel", title: "Legal Counsel",
    heading: "Who this survey is for: Qualified Legal Counsel",
    introduction: "You are receiving this survey because of your legal or regulatory expertise in Uganda.",
    questions: [
      ...sharedQuestions("What is your jurisdiction and area of practice?"),
      text("instrument_classification", legal, "How would each proposed instrument — tokenized equity, an asset-backed token, and a stablecoin payment — be classified under current Ugandan law?", true),
      text("permitted_entities", legal, "Which entities may act as issuer, platform operator, placement agent, broker, custodian, and payment provider?", true),
      text("legal_register", legal, "Which legal register and company-law process govern tokenized equity, and is an SPV required for any asset-backed structure?", true),
      text("distribution_restrictions", legal, "What marketing and distribution restrictions apply to each investor class?", true),
      text("payment_permissions", legal, "What payment, FX and stablecoin permissions and providers are available?", true),
      text("investor_protections", legal, "What tax treatment, reporting obligations, consents, disclosures, and investor protections apply?", true),
      text("structure_viability", legal, "Is the proposed first issuance structure viable as described? If not, what would need to change?", true),
      ...contactQuestions,
    ],
  },
  {
    key: "partners", title: "Institution or Partner",
    heading: "Who this survey is for: Institutions and Professional Partners",
    introduction: "You are receiving this survey because of your role in a financial institution or professional practice in Uganda.",
    questions: [
      ...sharedQuestions("What type of institution or practice are you, and where are you based?"),
      { id: "roles", section: partnering, label: "Which roles could your organisation perform?", type: "checkboxes", options: ["issuer", "platform operator", "placement agent", "custodian", "payment provider", "none of these"] },
      text("licensing_constraints", partnering, "What licensing or other constraints apply?", true),
      ...contactQuestions,
    ],
  },
];

export function getForm(key: unknown): ResearchForm | undefined {
  return forms.find((form) => form.key === key);
}
