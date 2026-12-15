# Pitch deck research forms (slide 18)

- Status: superseded for UI, question content, navigation, and validation by `docs/superpowers/specs/2026-12-13-pitch-deck-research-form-redesign-design.md`; retained as a historical record
- Owner and author: @YodHeVauHe
- Related: PR #36 (`issue-35-cma-validation`, defines slides 01-17), PR #29 and PR #30 (the four Tally surveys, issue #2)
- Supersedes for new responses: the "raw answers stay in Tally" decision in `docs/superpowers/specs/2026-11-20-phase0-survey-instrument-design.md` (branch `issue-2-phase0-survey-design`)

## Purpose

Move the four TokenWork market research forms from Tally into the pitch deck so that a visitor picks their audience and fills in the matching form with the deck's own UI. Responses are stored in Supabase.

## Decisions agreed in chat

| Question | Decision |
|---|---|
| What the visitor selects | The four audiences the Tally forms already split by: Founder or Issuer, Investor, Legal Counsel, Institution or Partner |
| Where submissions are stored | A table in a Supabase project named `tokenwork` |
| Where the forms sit | Inside the deck, as one new slide after Closing |
| The Tally forms | Stay published until the deck forms are live and one real submission is confirmed in Supabase; then set to draft |
| GitHub account | YodHeVauHe |

Tally cannot be the store: its API can list, read and delete submissions but has no endpoint that creates one (checked against https://developers.tally.so/llms.txt on 2026-12-13).

## What the visitor sees

- **Slide 18, "Market Research"** (slide id `research`, address `/research`), placed after Closing. Slides 01 to 17 are not changed.
- **Choose an audience.** The slide opens with four cards: Founder or Issuer, Investor, Legal Counsel, Institution or Partner. Each card carries one line on who the form is for.
- **Fill in the form.** Choosing a card shows that form in the same slide, with its introduction, sections and questions. A "Change audience" link returns to the cards and clears any answers typed so far.
- **Thank you.** After a successful save the form is replaced by a confirmation carrying the closing text in section "Changes to the Tally content".
- **One link per group.** `/research?audience=<key>` opens with that form already selected. Keys: `founders`, `investors`, `counsel`, `partners`. An unknown value shows the cards.
- **Our UI.** The deck's palette and square-cornered cards throughout, with custom controls for text, multi-line text, single choice, tick-boxes (choose any), a 1-to-5 scale, email and phone.
- **Navigation pause.** The form panel is bounded to the slide viewport and owns vertical overflow. Scrolling and swiping inside it move the form instead of the deck; the deck's gesture handlers ignore the marked panel without stopping browser scroll events. Key presses inside the panel do not change slides. Text inside the panel can be selected.

## How it is built

- **One definition file** (`PitchDeck/lib/research/forms.ts`) lists the four audiences and every question with its id, type, section, label and options. The slide, the browser-side check and the server-side check all read it, so each question is written once.
- **One renderer** draws any question type from the definition. This is preferred over four hand-written forms because a question is added or changed in one place.
- **New files:**
  - `PitchDeck/lib/research/forms.ts` (definition) and the submission check module
  - the form controls and the form panel under `PitchDeck/components/research/`
  - `PitchDeck/components/slides/18-research.tsx`
  - `PitchDeck/app/api/research/route.ts`
  - one SQL file for the table, and the Node test files
- **Changed files:**
  - `PitchDeck/components/slides/index.tsx`, to register slide 18
  - `PitchDeck/components/presentation/presentation.tsx`, for the navigation pause
- **No new npm dependency.** The server endpoint calls Supabase's REST endpoint directly over HTTPS.

## Saving a submission

- **Endpoint.** `POST /api/research`, served by the PitchDeck app on Vercel. Only POST is accepted. The route must take precedence over the existing catch-all page route; this is checked in the browser pass.
- **Server-side checks.** The endpoint trusts nothing from the browser:
  - `audience` is one of the four keys
  - every answer key is a question of that audience, and no unknown key is accepted
  - each answer has the right shape: text within its length limit, a choice among the allowed options, a scale value from 1 to 5, an email-shaped value, a phone string
  - the request body is at most 64 KB
  - the consent answer is present, otherwise the submission is rejected
- **Length limits.** Long-text answers 4,000 characters; short answers and the respondent code 200 characters; phone 40 characters.
- **Spam.** The form includes a hidden field that people cannot see. A submission with that field filled is dropped; the endpoint still answers success so that simple bots do not retry. For valid submissions, the server rate-limits each Vercel client IP to 10 submissions per 15-minute window. Only an HMAC-SHA256 of the IP is stored in a separate RLS-protected table, and inactive keys are removed after one day.
- **Table.** `research_submissions` holds one row per submission:

  | Column | Type | Notes |
  |---|---|---|
  | `id` | uuid | Primary key |
  | `audience` | text | One of the four keys, enforced by a check constraint |
  | `respondent_code` | text | The respondent's chosen code, may be empty |
  | `quote_allowed` | boolean | Whether answers may be quoted anonymously |
  | `answers` | jsonb | Keyed by question id; contact details are never included |
  | `contact` | jsonb, nullable | Name, email and phone, only when the respondent gave them |
  | `created_at` | timestamptz | Set by the database |

- **One write.** Anonymous answers and contact details are written in the same row in one insert, so they can never be split or half-saved. Contact details sit in their own column: anonymous summaries can be drawn from `answers` alone, and contact details can be deleted later with one statement.
- **Rate-limit state.** `research_submission_rate_limits` stores one short-lived keyed IP hash and rolling-window count per address. A `SECURITY INVOKER` RPC is executable only by `service_role`; it atomically increments the count and prunes inactive rows.
- **Access.** Row-level security is enabled on the table and no access policies are created, so the table cannot be reached with public keys. Only the server endpoint writes to it, using the project's secret key.
- **Configuration.** Two environment variables on the Vercel project, read only on the server: `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. Neither carries a `NEXT_PUBLIC_` prefix, so neither reaches the browser.
- **Failed save.** The form stays filled in and shows a "not sent, retry" message. The endpoint reports invalid submissions as 400, rate-limited submissions as 429, and an unavailable store as 503, without internal details.

## Changes to the Tally content

- **Carried over word for word:** every question, option, section heading, introduction and disclaimer (listed in the appendix).
- **Change 1, the closing line.** "Your responses stay in Tally and will be summarised anonymously for this market research" would no longer be true. The thank-you reads: "Thank you. Your responses are stored securely and will be summarised anonymously for this market research."
- **Change 2, consent.** The visitor must tick "I consent" before the submit button becomes active. Tally's settings did not show whether the box was required there. Every other question stays optional, as in Tally.
- **Unchanged.** The respondent chooses a code instead of a name, and follow-up permission is asked before the optional contact fields, as in the Tally forms. Selecting follow-up does not prefill the optional phone field.

## The Tally forms

- The four Tally forms stay published for now, and all four currently have zero submissions.
- They are set to draft only when the deck forms are live, one real submission is confirmed in Supabase, and the user agrees at that point.
- When that happens, the links in `docs/phase0/survey-instrument.md` (PR #30) are replaced with the four deck links.

## Testing

- **Logic tests.** The question definition and the server-side check are tested with Node's built-in test runner. The installed Node (22.22) runs TypeScript directly, so no test package is added. Checked on 2026-12-13: this works when a module imports another with its explicit `.ts` path, which the TypeScript settings must allow (the project already compiles without emitting files). The definition and the submission check modules are written that way; the React components keep the existing `@/` imports.
- **Existing checks.** `npm run lint`, `npm run typecheck` and `npm run build` in `PitchDeck/` must pass.
- **Browser pass.** All four forms render and accept input; scrolling, swiping and typing inside the form do not change the slide; `/research?audience=<key>` opens the right form; a phone-width screen is usable.
- **Real save.** One test submission is sent from the local build, confirmed in the table, then deleted.
- **Rejected input.** A submission with an unknown question, an out-of-range scale value, a filled hidden field and a missing consent is rejected or dropped.

## Open items at the time of writing

1. **The Supabase project does not exist yet.** Creating `tokenwork` in the Foundation Stone Algorithms organisation was refused: the organisation is on the free plan, and the account has reached its limit of two active projects (`backtestengine-auth` and `xba-auth`). The user must pause or delete one existing project, upgrade the organisation, or name another organisation.
2. **The Composio connection to Vercel rejects requests.** Both connected Vercel accounts return "Not authorized", so the environment variables are not set yet.
3. **Slide number.** This work is stacked on the `issue-35-cma-validation` branch so that the new slide is 18. If that branch is not merged first, the slide is 17 on `main` and its number must be adjusted.

## Appendix: form content carried over from Tally

All four forms share the title **TokenWork Uganda Market Research — SME, Investor & Partner Discovery**.

### Shared text

1. An audience heading (see each form) and one audience-specific line.
2. "TokenWork is conducting independent exploratory research to understand business financing needs, investor preferences, and institutional considerations. This survey is for neutral market research only and is not a securities offer, investment solicitation, or fundraising initiative."
3. "Participation is entirely voluntary. No investment offer, fundraising offer, or commitment is being made through this survey."
4. "Please do not submit any confidential documents, bank details, national ID numbers, passwords, or other sensitive personal information. Contact details (name, email, phone) are completely optional and follow-up consent is collected separately at the end."
5. "By proceeding, you consent to participate in this anonymous market research survey."

### Shared questions

**About you**

- "I consent to participate in this anonymous market research survey." One tick-box: "I consent"
- "What code should we use to identify your responses? Choose any short code — do not use your name." Text
- (The audience profile question; see each form)
- "May we quote your answers anonymously in the research summary?" Single choice: "Yes", "No"

**Follow-up (optional)**

- "May we contact you for a follow-up?" Single choice: "Yes", "No"
- "Name" Text
- "Email" Email
- "Phone number" Phone, Uganda as the default country code, international format

### Founders and Issuers (Tally form `zEMpZ1`, 15 questions)

- Heading: "Who this survey is for: Founders and Issuers"
- Line: "You are receiving this survey because of your experience as a founder or issuer seeking finance in Uganda."
- Profile question: "What sector are you in, and where are you based?" Text

**Your financing experience**

- "Tell us about your most recent attempt to raise capital — the amount, timeline, outcome, and the main blocker." Multi-line text
- "Which financing options did you consider, and why were they accepted or rejected?" Multi-line text
- "What documents, verification, or reporting did investors or institutions request?" Multi-line text
- "What would make a digital issuance workflow trustworthy enough for you to use?" Multi-line text
- "Which of these records do you already have?" Tick-boxes, choose any: "business registration", "ownership evidence", "12-month bank statement", "6-month mobile-money statement", "GPS/LC1 location", "none of these"
- "How willing would you be to test a simulated issuance workflow?" Scale 1 to 5, "Not willing" to "Very willing"
- "When could you give feedback?" Text

### Investors (Tally form `2jAqLp`, 11 questions)

- Heading: "Who this survey is for: Investors"
- Line: "You are receiving this survey because of your perspective as an investor considering opportunities in Uganda."
- Profile question: "What type of investor are you, and where are you based?" Text

**Your investment criteria**

- "As an investor, what evidence, rights and exit terms would you require?" Multi-line text
- "How do you view simulated investor eligibility for this kind of issuance?" Multi-line text
- "How willing would you be to review and subscribe in a simulation?" Scale 1 to 5, "Not willing" to "Very willing"

### Legal Counsel (Tally form `xVDk2G`, 15 questions)

- Heading: "Who this survey is for: Qualified Legal Counsel"
- Line: "You are receiving this survey because of your legal or regulatory expertise in Uganda."
- Profile question: "What is your jurisdiction and area of practice?" Text

**Regulatory analysis**

- "How would each proposed instrument — tokenized equity, an asset-backed token, and a stablecoin payment — be classified under current Ugandan law?" Multi-line text
- "Which entities may act as issuer, platform operator, placement agent, broker, custodian, and payment provider?" Multi-line text
- "Which legal register and company-law process govern tokenized equity, and is an SPV required for any asset-backed structure?" Multi-line text
- "What marketing and distribution restrictions apply to each investor class?" Multi-line text
- "What payment, FX and stablecoin permissions and providers are available?" Multi-line text
- "What tax treatment, reporting obligations, consents, disclosures, and investor protections apply?" Multi-line text
- "Is the proposed first issuance structure viable as described? If not, what would need to change?" Multi-line text

### Institutions and Professional Partners (Tally form `jeodLR`, 10 questions)

- Heading: "Who this survey is for: Institutions and Professional Partners"
- Line: "You are receiving this survey because of your role in a financial institution or professional practice in Uganda."
- Profile question: "What type of institution or practice are you, and where are you based?" Text

**Your potential role**

- "Which roles could your organisation perform?" Choose any: "issuer", "platform operator", "placement agent", "custodian", "payment provider", "none of these"
- "What licensing or other constraints apply?" Multi-line text

### Closing line in Tally (replaced, see "Changes to the Tally content")

"Thank you. Your responses stay in Tally and will be summarised anonymously for this market research."
