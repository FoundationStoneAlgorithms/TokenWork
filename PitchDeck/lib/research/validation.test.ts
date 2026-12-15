import assert from "node:assert/strict";
import { test } from "node:test";
import { forms, getForm } from "./forms.ts";
import { validateSubmission } from "./validation.ts";

const coreAnswers = {
  founders: {
    consent: ["I consent"],
    sector: "Agriculture and agro-processing",
    operating_region: "Eastern",
    financing_need_band: "UGX 100m to under 500m",
  },
  investors: {
    consent: ["I consent"],
    investor_type: "Individual",
    ticket_band: "UGX 25m to under 100m",
    investment_horizon: "3 to under 5 years",
  },
  counsel: {
    consent: ["I consent"],
    jurisdiction: "Uganda",
    practice_area: "Capital markets and securities",
    equity_feasibility: "Viable with changes",
  },
  partners: {
    consent: ["I consent"],
    organization_type: "Financial institution",
    roles: ["payment provider"],
    authorization_status: "Currently authorized",
  },
} as const;

const submission = (answers: Record<string, unknown> = {}, audience = "founders") => ({
  audience,
  answers: { ...coreAnswers[audience as keyof typeof coreAnswers], ...answers },
  website: "",
});

test("each audience has the complete questionnaire and unique question IDs", () => {
  assert.deepEqual(forms.map((form) => [form.key, form.questions.length]), [
    ["founders", 16], ["investors", 14], ["counsel", 16], ["partners", 13],
  ]);
  for (const form of forms) {
    assert.equal(new Set(form.questions.map((question) => question.id)).size, form.questions.length);
    assert.equal(validateSubmission(submission({}, form.key)).status, "valid");
  }
  assert.equal(getForm("unknown"), undefined);
  assert.equal(getForm("toString"), undefined);
});

test("provides guidance for financial, legal, and authorization choices", () => {
  const questionsNeedingGuidance = [
    ["founders", "financing_need_band"],
    ["founders", "financing_timing"],
    ["investors", "ticket_band"],
    ["counsel", "equity_feasibility"],
    ["partners", "authorization_status"],
  ] as const;

  for (const [audience, questionId] of questionsNeedingGuidance) {
    const question = getForm(audience)?.questions.find(({ id }) => id === questionId);
    assert.ok(question?.helpText, `${audience}.${questionId} should explain the answer`);
  }
});

test("keeps core response categories consistent across audiences", () => {
  const expectedOptions = {
    founders: {
      sector: [
        "Agriculture and agro-processing",
        "Trade/wholesale/distribution",
        "Manufacturing",
        "ICT/STEM",
        "Professional services",
        "Other",
      ],
      operating_region: [
        "Kampala",
        "Central (excluding Kampala)",
        "Eastern",
        "Northern",
        "Western",
        "Outside Uganda",
      ],
    },
    investors: {
      investor_type: [
        "Individual",
        "Family office",
        "Institutional investor/fund",
        "Diaspora",
        "Angel/early-stage",
        "Other",
      ],
    },
    counsel: {
      jurisdiction: ["Uganda", "East African Community", "Other"],
      practice_area: [
        "Capital markets and securities",
        "Corporate/company law",
        "Banking/payments",
        "Tax",
        "Other",
      ],
    },
    partners: {
      organization_type: [
        "Financial institution",
        "Investment firm/fund",
        "Legal/accounting/professional practice",
        "Custodian/CSD",
        "Payment provider/fintech",
        "Public body",
        "Other",
      ],
      roles: [
        "issuer",
        "platform operator",
        "placement agent",
        "custodian",
        "payment provider",
        "none of these",
      ],
    },
  } as const;

  for (const [audience, questions] of Object.entries(expectedOptions)) {
    for (const [questionId, options] of Object.entries(questions)) {
      const question = getForm(audience)?.questions.find(({ id }) => id === questionId);
      assert.deepEqual(question?.type === "choice" || question?.type === "checkboxes" ? question.options : [], options);
    }
  }
});

test("accepts declared timing, horizon, and authorization choices only", () => {
  for (const value of [
    "Within 3 months",
    "3 to under 6 months",
    "6 to under 12 months",
    "12 to under 24 months",
    "24 months or more",
    "Not sure",
  ]) {
    assert.equal(validateSubmission(submission({ financing_timing: value })).status, "valid");
  }
  for (const value of [
    "Under 1 year",
    "1 to under 3 years",
    "3 to under 5 years",
    "5 years or more",
    "Not sure",
  ]) {
    assert.equal(validateSubmission(submission({ investment_horizon: value }, "investors")).status, "valid");
  }
  for (const value of ["Currently authorized", "Authorization may be needed", "Not applicable", "Unsure"]) {
    assert.equal(validateSubmission(submission({ authorization_status: value }, "partners")).status, "valid");
  }
  assert.equal(validateSubmission(submission({ financing_timing: "tomorrow" })).status, "invalid");
});

test("accepts the minimum structured response for each audience", () => {
  for (const [audience, answers] of Object.entries(coreAnswers)) {
    assert.equal(validateSubmission({ audience, answers, website: "" }).status, "valid");
  }
});

test("rejects each missing required research answer", () => {
  const requiredIds = {
    founders: ["sector", "operating_region", "financing_need_band"],
    investors: ["investor_type", "ticket_band", "investment_horizon"],
    counsel: ["jurisdiction", "practice_area", "equity_feasibility"],
    partners: ["organization_type", "roles", "authorization_status"],
  } as const;
  for (const audience of Object.keys(requiredIds) as (keyof typeof requiredIds)[]) {
    for (const id of requiredIds[audience]) {
      const answers: Record<string, unknown> = { ...coreAnswers[audience] };
      delete answers[id];
      const result = validateSubmission({ audience, answers, website: "" });
      assert.equal(result.status, "invalid");
      if (result.status === "invalid") assert.ok(result.errors[id]);
    }
  }
});

test("accepts declared UGX bands and rejects undeclared amounts", () => {
  for (const band of [
    "Below UGX 100m",
    "UGX 100m to under 500m",
    "UGX 500m to under 1b",
    "UGX 1b to under 5b",
    "UGX 5b or more",
    "Not sure",
    "Prefer not to say",
  ]) assert.equal(validateSubmission({ audience: "founders", answers: { ...coreAnswers.founders, financing_need_band: band }, website: "" }).status, "valid");

  for (const band of [
    "Below UGX 5m",
    "UGX 5m to under 25m",
    "UGX 25m to under 100m",
    "UGX 100m to under 500m",
    "UGX 500m to under 1b",
    "UGX 1b or more",
    "Prefer not to say",
  ]) assert.equal(validateSubmission({ audience: "investors", answers: { ...coreAnswers.investors, ticket_band: band }, website: "" }).status, "valid");

  assert.equal(validateSubmission({
    audience: "founders",
    answers: { ...coreAnswers.founders, financing_need_band: "UGX 10m" },
    website: "",
  }).status, "invalid");
});

test("core research answers are retained and quotation defaults to false", () => {
  const result = validateSubmission(submission());
  assert.equal(result.status, "valid");
  if (result.status !== "valid") return;
  assert.equal(result.row.audience, "founders");
  assert.equal(result.row.respondent_code, "");
  assert.equal(result.row.quote_allowed, false);
  assert.deepEqual(result.row.answers, coreAnswers.founders);
  assert.equal(result.row.contact, null);
});

test("rejects invalid envelopes and unknown audiences", () => {
  for (const input of [null, [], "text", {}, { audience: "founders", answers: [] },
    submission({}, "unknown"), submission({}, "toString"),
    { ...submission(), extra: true }, { ...submission(), website: 42 }]) {
    assert.equal(validateSubmission(input).status, "invalid");
  }
});

test("rejects missing or malformed consent", () => {
  for (const consent of [undefined, [], false, true, "I consent", ["No"], ["I consent", "I consent"]]) {
    assert.equal(validateSubmission(submission({ consent })).status, "invalid");
  }
});

test("rejects unknown, cross-audience, and prototype-like question keys", () => {
  for (const answers of [{ unknown: "x" }, { investor_evidence: "x" },
    { constructor: "x" }, JSON.parse('{"__proto__":"x"}')]) {
    assert.equal(validateSubmission(submission(answers)).status, "invalid");
  }
});

test("validates each answer shape, allowed choices, and integer scale bounds", () => {
  for (const answers of [
    { sector: 42 }, { capital_attempt: [] }, { quote_allowed: "Maybe" },
    { records: "Business registration" }, { records: ["unknown"] },
    { records: ["Business registration", "Business registration"] },
    { pilot_readiness: 0 }, { pilot_readiness: 6 }, { pilot_readiness: 1.5 },
    { pilot_readiness: "3" }, { pilot_readiness: null }, { email: "not-an-email" },
    { phone: 256 }, { follow_up: "Maybe" }, { financing_need_band: "UGX 10m" },
  ]) assert.equal(validateSubmission(submission(answers)).status, "invalid");
  for (const pilotReadiness of [1, 5]) {
    assert.equal(validateSubmission(submission({ pilot_readiness: pilotReadiness })).status, "valid");
  }
  assert.equal(validateSubmission(submission({
    records: ["Business registration", "Ownership evidence"], quote_allowed: "Yes",
  })).status, "valid");
});

test("rejects obvious junk and unsafe free-text answers", () => {
  for (const answers of [
    { capital_attempt: "aaaaaa" },
    { capital_attempt: "https://spam.example" },
    { capital_attempt: "asdf asdf asdf" },
    { legal_gates: "<script>alert('x')</script>" },
    { financing_timing: "!!!" },
  ]) assert.equal(validateSubmission(submission(answers)).status, "invalid");

  assert.equal(validateSubmission(submission({
    capital_attempt: "Raised working capital from family after a bank loan took too long.",
  })).status, "valid");
});

test("enforces text, respondent code, email, and phone length boundaries", () => {
  const meaningfulText = (limit: number) => "Uganda market research ".repeat(Math.ceil(limit / 23)).slice(0, limit);
  for (const [id, limit] of [["capital_attempt", 4000], ["respondent_code", 200],
    ["name", 200], ["phone", 40]] as const) {
    const contactPermission = id === "name" || id === "phone" ? { follow_up: "Yes" } : {};
    const validValue = id === "phone" ? "+256 700 000 000" : meaningfulText(limit);
    assert.equal(validateSubmission(submission({ ...contactPermission, [id]: validValue })).status, "valid");
    assert.equal(validateSubmission(submission({ ...contactPermission, [id]: "x".repeat(limit + 1) })).status, "invalid");
  }
  assert.equal(validateSubmission(submission({ follow_up: "Yes", email: `${"a".repeat(194)}@x.org` })).status, "valid");
  assert.equal(validateSubmission(submission({ follow_up: "Yes", email: `${"a".repeat(195)}@x.org` })).status, "invalid");
});

test("stores contact details separately and preserves follow-up permission in answers", () => {
  const result = validateSubmission(submission({
    respondent_code: " SYNTHETIC-01 ", quote_allowed: "Yes", follow_up: "Yes",
    name: " Test Person ", email: " test@example.org ", phone: "+256 700 000 000",
  }));
  assert.equal(result.status, "valid");
  if (result.status !== "valid") return;
  assert.equal(result.row.respondent_code, "SYNTHETIC-01");
  assert.equal(result.row.quote_allowed, true);
  assert.deepEqual(result.row.contact, {
    name: "Test Person", email: "test@example.org", phone: "+256 700 000 000",
  });
  assert.deepEqual(result.row.answers, {
    ...coreAnswers.founders,
    respondent_code: "SYNTHETIC-01",
    quote_allowed: "Yes",
    follow_up: "Yes",
  });
});

test("allows follow-up without a phone number but rejects an incomplete country prefix", () => {
  assert.equal(validateSubmission(submission({
    follow_up: "Yes",
    email: "synthetic@example.org",
  })).status, "valid");
  assert.equal(validateSubmission(submission({
    follow_up: "Yes",
    phone: "+256",
  })).status, "invalid");
});

test("rejects contact details when follow-up permission is not granted", () => {
  for (const answers of [
    { email: "synthetic@example.org" },
    { follow_up: "No", phone: "+256 700 000 000" },
  ]) {
    assert.equal(validateSubmission(submission(answers)).status, "invalid");
  }
});

test("omits blank optional answers and empty contact values", () => {
  assert.deepEqual(validateSubmission(submission({
    name: " ", email: "", phone: "", capital_attempt: "", records: [], quote_allowed: "",
  })), validateSubmission(submission()));
});

test("drops filled honeypots without requiring valid survey answers", () => {
  assert.deepEqual(validateSubmission({ website: "https://spam.invalid" }), { status: "dropped" });
});
