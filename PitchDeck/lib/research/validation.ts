import { getForm, type Answer, type Answers, type Audience, type Question } from "./forms.ts";

export type SubmissionRow = {
  audience: Audience;
  respondent_code: string;
  quote_allowed: boolean;
  answers: Answers;
  contact: { name?: string; email?: string; phone?: string } | null;
};
export type ValidationResult =
  | { status: "invalid"; errors: Record<string, string> }
  | { status: "dropped" }
  | { status: "valid"; row: SubmissionRow };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validAnswer(question: Question, value: unknown): value is Answer {
  switch (question.type) {
    case "choice":
      return typeof value === "string" && (value === "" || question.options.includes(value));
    case "checkboxes":
      return Array.isArray(value) && value.length <= question.options.length &&
        new Set(value).size === value.length &&
        value.every((option) => typeof option === "string" && question.options.includes(option));
    case "scale":
      return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;
    default:
      if (typeof value !== "string" || value.length > question.maxLength) return false;
      return question.type !== "email" || value.trim() === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }
}

export function validateSubmission(input: unknown): ValidationResult {
  const invalid = { status: "invalid", errors: { form: "Please check your submission." } } as const;
  if (!isRecord(input)) return invalid;
  if (typeof input.website === "string" && input.website.length > 0) return { status: "dropped" };
  if (input.website !== undefined && typeof input.website !== "string") return invalid;
  if (Object.keys(input).some((key) => !["audience", "answers", "website"].includes(key))) return invalid;
  const form = getForm(input.audience);
  if (!form || !isRecord(input.answers)) return invalid;

  const errors: Record<string, string> = {};
  const answers: Answers = {};
  const contact: NonNullable<SubmissionRow["contact"]> = {};
  for (const [id, value] of Object.entries(input.answers)) {
    const question = form.questions.find((question) => question.id === id);
    if (!question) return invalid;
    if (!validAnswer(question, value)) {
      errors[id] = "Please enter a valid answer within the stated limit.";
      continue;
    }
    const normalized = typeof value === "string" ? value.trim() : value;
    if (normalized === "" || (Array.isArray(normalized) && normalized.length === 0)) continue;
    if (id === "name" || id === "email" || id === "phone") {
      contact[id] = normalized as string;
    } else {
      answers[id] = normalized;
    }
  }
  if (!Array.isArray(answers.consent) || !answers.consent.includes("I consent")) {
    errors.consent = "Please select I consent to participate.";
  }
  if (Object.keys(contact).length && answers.follow_up !== "Yes") {
    errors.follow_up = "Please allow follow-up before adding contact details.";
  }
  if (Object.keys(errors).length) return { status: "invalid", errors };
  return {
    status: "valid",
    row: {
      audience: form.key,
      respondent_code: typeof answers.respondent_code === "string" ? answers.respondent_code : "",
      quote_allowed: answers.quote_allowed === "Yes",
      answers,
      contact: Object.keys(contact).length ? contact : null,
    },
  };
}
