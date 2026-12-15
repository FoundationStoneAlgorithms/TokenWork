export type Audience = "founders" | "investors" | "counsel" | "partners";
export type Answer = string | string[] | number;
export type Answers = Record<string, Answer>;

type QuestionBase = {
  id: string;
  section: string;
  label: string;
  required: boolean;
  helpText?: string;
};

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

export const instrumentVersion = 2;
export const surveyTitle = "TokenWork Uganda Market Research";
export const estimatedCompletionTime = "About 5–7 minutes";
export const introduction = [
  "TokenWork is conducting voluntary, independent research about business financing, investor requirements, and institutional readiness in Uganda. This is not an investment offer or fundraising request.",
  "Please do not share confidential documents, account details, national ID numbers, passwords, or other sensitive personal information. Contact details are optional and requested only if you choose follow-up.",
] as const;
export const thankYou = "Thank you. Your responses are stored securely and will be summarised anonymously for this market research.";

const about = "About you";
const financing = "Your financing needs";
const readiness = "Readiness and next steps";
const investing = "Your investment criteria";
const legal = "Legal and operating pathway";
const partnering = "Your organisation";
const followUp = "Optional follow-up";

function questionBase(
  id: string,
  section: string,
  label: string,
  required = false,
  helpText?: string,
): QuestionBase {
  return { id, section, label, required, ...(helpText ? { helpText } : {}) };
}

function text(
  id: string,
  section: string,
  label: string,
  long = false,
  required = false,
  helpText?: string,
): Question {
  return {
    ...questionBase(id, section, label, required, helpText),
    type: long ? "long-text" : "text",
    maxLength: long ? 4000 : 200,
  };
}

function choice(
  id: string,
  section: string,
  label: string,
  options: readonly string[],
  required = false,
  helpText?: string,
): Question {
  return {
    ...questionBase(id, section, label, required, helpText),
    type: "choice",
    options,
  };
}

function checkboxes(
  id: string,
  section: string,
  label: string,
  options: readonly string[],
  required = false,
  helpText?: string,
): Question {
  return {
    ...questionBase(id, section, label, required, helpText),
    type: "checkboxes",
    options,
  };
}

function scale(
  id: string,
  section: string,
  label: string,
  minLabel: string,
  maxLabel: string,
  helpText?: string,
): Question {
  return {
    ...questionBase(id, section, label, false, helpText),
    type: "scale",
    minLabel,
    maxLabel,
  };
}

function sharedQuestions(): Question[] {
  return [
    checkboxes(
      "consent",
      about,
      "I consent to participate in this anonymous market research survey.",
      ["I consent"],
      true,
    ),
    text(
      "respondent_code",
      about,
      "What short code should we use to identify your responses? Do not use your name.",
    ),
    choice(
      "quote_allowed",
      about,
      "May we quote your answers anonymously in the research summary?",
      ["Yes", "No"],
    ),
  ];
}

const contactQuestions: Question[] = [
  choice("follow_up", followUp, "May we contact you for a follow-up?", ["Yes", "No"]),
  text("name", followUp, "Name"),
  { ...questionBase("email", followUp, "Email"), type: "email", maxLength: 200 },
  { ...questionBase("phone", followUp, "Phone number"), type: "phone", maxLength: 40 },
];

const financingNeedBands = [
  "Below UGX 100m",
  "UGX 100m to under 500m",
  "UGX 500m to under 1b",
  "UGX 1b to under 5b",
  "UGX 5b or more",
  "Not sure",
  "Prefer not to say",
] as const;

const investorTicketBands = [
  "Below UGX 5m",
  "UGX 5m to under 25m",
  "UGX 25m to under 100m",
  "UGX 100m to under 500m",
  "UGX 500m to under 1b",
  "UGX 1b or more",
  "Prefer not to say",
] as const;

const financingTimingBands = [
  "Within 3 months",
  "3 to under 6 months",
  "6 to under 12 months",
  "12 to under 24 months",
  "24 months or more",
  "Not sure",
] as const;

const instrumentFeasibilityOptions = [
  "Likely within the current framework",
  "Likely needs a different or additional approval",
  "Depends on the exact structure",
  "Not enough information",
  "Outside my practice",
] as const;

export const forms: readonly ResearchForm[] = [
  {
    key: "founders",
    title: "Founder or Issuer",
    heading: "Founder or Issuer",
    introduction: "For founders and issuers who have sought or expect to seek business finance in Uganda.",
    questions: [
      ...sharedQuestions(),
      choice("sector", about, "Which sector best describes your business?", [
        "Agriculture and agro-processing",
        "Trade/wholesale/distribution",
        "Manufacturing",
        "ICT/STEM",
        "Professional services",
        "Other",
      ], true),
      choice("operating_region", about, "Where does your business mainly operate?", [
        "Kampala",
        "Central (excluding Kampala)",
        "Eastern",
        "Northern",
        "Western",
        "Outside Uganda",
      ], true),
      choice(
        "financing_need_band",
        financing,
        "Approximately how much capital would your business seek?",
        financingNeedBands,
        true,
        "Choose a range rather than entering an exact or confidential figure.",
      ),
      choice(
        "financing_timing",
        financing,
        "When would you expect to need this capital?",
        financingTimingBands,
        false,
        "A broad estimate is enough; choose Not sure if the timing is unclear.",
      ),
      checkboxes("use_of_funds", financing, "What would the capital mainly support?", [
        "Working capital or inventory",
        "Equipment or productive assets",
        "Fulfilling a confirmed order",
        "Hiring or skills",
        "Business expansion",
        "Refinancing",
        "Other",
      ]),
      checkboxes("financing_routes", financing, "Which financing routes have you tried or seriously considered?", [
        "Bank loan",
        "SACCO or microfinance",
        "Family or friends",
        "Grant",
        "Investor or equity finance",
        "Trade or supplier finance",
        "Other",
        "None yet",
      ]),
      checkboxes("records", financing, "Which business records could you currently provide to a potential partner?", [
        "Business registration",
        "Ownership evidence",
        "12-month bank statement",
        "6-month mobile-money statement",
        "GPS or LC1 location evidence",
        "None of these",
      ]),
      scale(
        "pilot_readiness",
        readiness,
        "How ready would you be to review a simulated issuance workflow?",
        "Not ready",
        "Ready now",
      ),
      text(
        "capital_attempt",
        readiness,
        "Thinking of your most recent financing attempt, what happened and what was the main obstacle?",
        true,
      ),
      ...contactQuestions,
    ],
  },
  {
    key: "investors",
    title: "Investor",
    heading: "Investor",
    introduction: "For investors who assess or participate in business investment opportunities in Uganda.",
    questions: [
      ...sharedQuestions(),
      choice("investor_type", about, "Which category best describes you?", [
        "Individual",
        "Family office",
        "Institutional investor/fund",
        "Diaspora",
        "Angel/early-stage",
        "Other",
      ], true),
      choice(
        "ticket_band",
        investing,
        "What is your typical investment ticket range?",
        investorTicketBands,
        true,
        "Choose a broad range; no exact commitment or offer is being requested.",
      ),
      choice("investment_horizon", investing, "What investment horizon do you generally consider?", [
        "Under 1 year",
        "1 to under 3 years",
        "3 to under 5 years",
        "5 years or more",
        "Not sure",
      ], true),
      checkboxes("instrument_interest", investing, "Which types of opportunities would you consider reviewing?", [
        "Business equity",
        "Asset-backed investment",
        "Business debt",
        "Revenue sharing",
        "Not sure",
      ]),
      checkboxes("evidence_required", investing, "Which evidence or protections matter most before considering an opportunity?", [
        "Verified business and ownership records",
        "Financial performance and cash flow",
        "Independent due diligence",
        "Clear investor rights and governance",
        "Reporting after investment",
        "Defined exit or transfer terms",
      ]),
      scale("simulation_willingness", investing, "How willing would you be to review a simulated offering?", "Not willing", "Very willing"),
      text(
        "investor_evidence",
        investing,
        "What is the most important evidence, right, or exit condition you would need?",
        true,
      ),
      ...contactQuestions,
    ],
  },
  {
    key: "counsel",
    title: "Legal Counsel",
    heading: "Qualified Legal Counsel",
    introduction: "For qualified counsel with experience relevant to Uganda company, securities, payments, or financial law.",
    questions: [
      ...sharedQuestions(),
      choice("jurisdiction", about, "Which jurisdiction do you primarily advise in?", [
        "Uganda",
        "East African Community",
        "Other",
      ], true),
      choice("practice_area", about, "Which practice area is most relevant to your response?", [
        "Capital markets and securities",
        "Corporate/company law",
        "Banking/payments",
        "Tax",
        "Other",
      ], true),
      choice("equity_feasibility", legal, "At a high level, how feasible is a Uganda-first SME equity issue through licensed partners?", [
        "Viable as described",
        "Viable with changes",
        "Not viable as described",
        "Insufficient information",
        "Outside my practice",
      ], true, "This is exploratory research, not a request for a legal opinion."),
      choice("equity_classification", legal, "How would you initially assess the proposed equity use case?", instrumentFeasibilityOptions),
      choice("asset_backed_classification", legal, "How would you initially assess the proposed asset-backed use case?", instrumentFeasibilityOptions),
      choice("payment_classification", legal, "How would you initially assess a stablecoin payment use case?", instrumentFeasibilityOptions),
      checkboxes("licensed_roles", legal, "Which roles may require a licensed or approved entity?", [
        "Issuer",
        "Platform operator",
        "Placement agent or broker",
        "Custodian or central securities depository",
        "Payment provider",
        "Other",
        "Unsure",
      ]),
      checkboxes("approval_gates", legal, "Which approvals or processes could gate a first issuance?", [
        "CMA offer approval or registration",
        "Issuer company approvals",
        "Licensed intermediary",
        "Central securities depository or register",
        "Investor eligibility and distribution limits",
        "Payment, foreign-exchange, or AML controls",
        "Tax or disclosure obligations",
        "Unsure",
      ]),
      text("legal_gates", legal, "What single legal or operating change would most affect the first structure?", true),
      ...contactQuestions,
    ],
  },
  {
    key: "partners",
    title: "Institution or Partner",
    heading: "Institution or Professional Partner",
    introduction: "For financial institutions and professional practices considering a role in Uganda business financing.",
    questions: [
      ...sharedQuestions(),
      choice("organization_type", partnering, "Which category best describes your organization?", [
        "Financial institution",
        "Investment firm/fund",
        "Legal/accounting/professional practice",
        "Custodian/CSD",
        "Payment provider/fintech",
        "Public body",
        "Other",
      ], true),
      checkboxes("roles", partnering, "Which roles could your organization perform?", [
        "issuer",
        "platform operator",
        "placement agent",
        "custodian",
        "payment provider",
        "none of these",
      ], true),
      choice(
        "authorization_status",
        partnering,
        "What is the current status of the relevant license or authorization?",
        [
          "Currently authorized",
          "Authorization may be needed",
          "Not applicable",
          "Unsure",
        ],
        true,
        "Answer for the organization expected to perform the role.",
      ),
      checkboxes("service_capabilities", partnering, "Which services could your organization support?", [
        "Issuer onboarding or verification",
        "Offer structuring",
        "Placement or distribution",
        "Custody or ownership records",
        "Payments or settlement",
        "Due diligence",
        "Other",
      ]),
      choice(
        "pilot_timing",
        readiness,
        "When could your organization consider a controlled pilot?",
        financingTimingBands,
        false,
        "Choose the earliest realistic window, or Not sure.",
      ),
      text("licensing_constraints", partnering, "What is the main licensing, operating, or integration prerequisite?", true),
      ...contactQuestions,
    ],
  },
];

export function getForm(key: unknown): ResearchForm | undefined {
  return forms.find((form) => form.key === key);
}
