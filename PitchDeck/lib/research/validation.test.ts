import assert from "node:assert/strict";
import { test } from "node:test";
import { forms, getForm } from "./forms.ts";
import { validateSubmission } from "./validation.ts";

const submission = (answers: Record<string, unknown> = {}, audience = "founders") => ({
  audience,
  answers: { consent: ["I consent"], ...answers },
  website: "",
});

test("each audience has the complete questionnaire and unique question IDs", () => {
  assert.deepEqual(forms.map((form) => [form.key, form.questions.length]), [
    ["founders", 15], ["investors", 11], ["counsel", 15], ["partners", 10],
  ]);
  for (const form of forms) {
    assert.equal(new Set(form.questions.map((question) => question.id)).size, form.questions.length);
    assert.equal(validateSubmission(submission({}, form.key)).status, "valid");
  }
  assert.equal(getForm("unknown"), undefined);
  assert.equal(getForm("toString"), undefined);
});

test("consent is the only required answer and quotation defaults to false", () => {
  assert.deepEqual(validateSubmission(submission()), {
    status: "valid",
    row: {
      audience: "founders", respondent_code: "", quote_allowed: false,
      answers: { consent: ["I consent"] }, contact: null,
    },
  });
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
    { profile: 42 }, { capital_attempt: [] }, { quote_allowed: "Maybe" },
    { records: "business registration" }, { records: ["unknown"] },
    { records: ["business registration", "business registration"] },
    { willingness: 0 }, { willingness: 6 }, { willingness: 1.5 },
    { willingness: "3" }, { willingness: null }, { email: "not-an-email" },
    { phone: 256 }, { follow_up: "Maybe" },
  ]) assert.equal(validateSubmission(submission(answers)).status, "invalid");
  for (const willingness of [1, 5]) {
    assert.equal(validateSubmission(submission({ willingness })).status, "valid");
  }
  assert.equal(validateSubmission(submission({
    records: ["business registration", "ownership evidence"], quote_allowed: "Yes",
  })).status, "valid");
});

test("rejects obvious junk and unsafe free-text answers", () => {
  for (const answers of [
    { profile: "aaaaaa" },
    { profile: "https://spam.example" },
    { capital_attempt: "asdf asdf asdf" },
    { workflow_trust: "<script>alert('x')</script>" },
    { feedback_timing: "!!!" },
  ]) assert.equal(validateSubmission(submission(answers)).status, "invalid");

  assert.equal(validateSubmission(submission({
    profile: "Agriculture founder in Kampala",
    capital_attempt: "Raised working capital from family after a bank loan took too long.",
  })).status, "valid");
});

test("enforces text, respondent code, email, and phone length boundaries", () => {
  const meaningfulText = (limit: number) => "Uganda market research ".repeat(Math.ceil(limit / 23)).slice(0, limit);
  for (const [id, limit] of [["capital_attempt", 4000], ["profile", 200],
    ["respondent_code", 200], ["name", 200], ["phone", 40]] as const) {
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
    profile: "Agriculture, Kampala",
  }));
  assert.equal(result.status, "valid");
  if (result.status !== "valid") return;
  assert.equal(result.row.respondent_code, "SYNTHETIC-01");
  assert.equal(result.row.quote_allowed, true);
  assert.deepEqual(result.row.contact, {
    name: "Test Person", email: "test@example.org", phone: "+256 700 000 000",
  });
  assert.deepEqual(result.row.answers, {
    consent: ["I consent"], respondent_code: "SYNTHETIC-01", quote_allowed: "Yes",
    follow_up: "Yes", profile: "Agriculture, Kampala",
  });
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
    name: " ", email: "", phone: "", profile: "", records: [], quote_allowed: "",
  })), validateSubmission(submission()));
});

test("drops filled honeypots without requiring valid survey answers", () => {
  assert.deepEqual(validateSubmission({ website: "https://spam.invalid" }), { status: "dropped" });
});
