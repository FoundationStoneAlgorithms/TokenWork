# Pitch deck research form redesign

- Status: approved by owner in chat on 2026-12-13
- Owner: @YodHeVauHe
- Related: PR #38, issue #2 (reference only; this PR must not close Phase 0)
- Supersedes the visitor experience, form-content, and navigation details in `docs/superpowers/specs/2026-12-13-pitch-deck-research-forms-design.md`.

## Purpose

Redesign the four market research forms so the experience feels native to the TokenWork pitch deck and submissions produce comparable, decision-ready Phase 0 evidence. The forms must be easy to scan, usable on desktop and mobile, and honest about the voluntary research purpose.

## Agreed direction

The owner selected:

- A structured, focused research style: comparable answer bands and choices, supplemented by a few targeted written answers.
- A rebuild from Phase 0 decisions rather than a light reformat of the old Tally wording.
- Four audience-specific forms: Founder or Issuer, Investor, Qualified Legal Counsel, and Institution or Partner.
- One to three required core research answers per audience. Remaining research answers stay optional.
- One continuous form per audience, using the slide's own vertical scroll container. No nested scroll panel or multi-step wizard.
- An `instrument_version` stored with each submission so later analysis can distinguish question sets.
- Broad UGX ranges for financing needs and investor ticket sizes, with “Not sure” and “Prefer not to say” where appropriate. Proposed band boundaries below are for owner review.

## Visitor experience and visual system

- Slide 18 uses the existing `SectionLabel` component with `18 / Market Research`, in the same position and style as `17 / Closing` and the other slides.
- Use the normal `Slide` content shell and its single vertical scroller. The slide number, audience choice, survey content, and submit action participate in that slide scroll; the page itself remains fixed as part of the deck.
- Remove the bespoke “Independent market research” banner and nested dark scroll panel. Audience cards and question groups use the deck's editorial cards, line borders, muted text, gold accents, square corners, spacing, and typography.
- The audience choice screen has a concise research purpose, an estimated completion time, and four consistent audience cards.
- The selected form starts with its audience name, a brief audience-specific description, a short neutral-research notice, and an estimated completion time. Do not repeat long disclaimers before every question group.
- Use short section headings and explicit “Required” or “Optional” labels. Keep answer controls visible and keyboard accessible. Long text remains a compact optional prompt, not the dominant control.
- Selecting “Change audience” returns to the four cards and clears the current answers, matching the existing privacy behavior.
- The deck's global wheel and touch handlers ignore events whose target is inside the research interaction marker. They do not stop event propagation or prevent the browser's default scroll behavior.
- At narrow widths, the cards and fields stack to one column, the full form remains reachable by ordinary vertical scrolling, and controls stay touch sized.

## Research outcomes and question structure

The instrument maps to the Phase 0 goals in PRD section 13: identify actual financing pain, understand investor requirements, test legal and operating feasibility, identify pilot readiness, and inform MVP scope. Each question must support one of those decisions; remove generic prompts that do not lead to an actionable summary.

All forms share:

- Required participation consent.
- An optional respondent code instead of a name.
- An optional anonymous-quotation permission answer.
- Optional follow-up permission. Name, email, and phone appear only when permission is “Yes”; none is prefilled.
- A clear instruction not to enter confidential documents, account details, national IDs, or passwords.

### Founder or issuer

Collect:

- Required sector and Uganda operating region.
- Required approximate financing need using proposed UGX bands: below 100 million; 100 to below 500 million; 500 million to below 1 billion; 1 to below 5 billion; 5 billion or more; not sure; prefer not to say.
- Optional expected timing band for the financing need.
- Optional use-of-funds categories, most recent financing route and outcome, key barrier, records currently available, and readiness/timing for a pilot.
- One optional prompt for a concrete recent financing experience.

### Investor

Collect:

- Required investor category.
- Required typical ticket band using proposed UGX bands: below 5 million; 5 to below 25 million; 25 to below 100 million; 100 to below 500 million; 500 million to below 1 billion; 1 billion or more; prefer not to say.
- Required expected investment horizon band.
- Optional instrument interests, required evidence and investor protections, exit/liquidity expectations, and willingness to review a simulation.
- One optional prompt for the investor's most important decision criteria.

### Qualified legal counsel

Collect:

- Required jurisdiction and practice area.
- Required initial feasibility signal for a Uganda-first SME equity issuance through licensed partners: viable as described; viable with changes; not viable as described; insufficient information; outside my practice.
- Optional structured classifications for the proposed equity, asset-backed, and stablecoin-payment use cases; relevant issuer/operator/intermediary roles; required approvals and registers; distribution restrictions; and reasons for any gating concern.
- One optional prompt for the most important change needed to make the first structure viable.
- Clearly label answers as exploratory research, not a request for or substitute for a legal opinion.

### Institution or partner

Collect:

- Required institution or professional-practice category.
- Required possible role(s) from the existing role list.
- Required status band for the relevant authorization or license: currently authorized; authorization may be needed; not applicable; unsure.
- Optional service capacity, integration/operational constraints, readiness timeline, and conditions for a pilot.
- One optional prompt for the most significant constraint or prerequisite.

## Validation, response data, and versioning

- The form definition remains the single source for question IDs, answer types, options, required flags, field limits, and help text. Browser and server validation consume the same rules.
- Client validation gives concise field-level feedback before a request is sent. Server validation remains authoritative.
- Structured required fields reject blank answers. Optional fields accept blank answers. Choice, multiple-choice, amount-band, timing-band, confidence, and scale responses accept only declared options.
- Free-text answers are length limited and reject obvious junk, markup, and URL-only spam without attempting to judge legitimate prose.
- The form definition exports `instrumentVersion = 2`. The route assigns that version; it is never trusted from the browser.
- Add a non-null `instrument_version` column to `research_submissions`, preserving any existing rows as version 1 and saving redesigned responses as version 2. Keep contact details in their separate nullable column and never copy them into the answer JSON.
- Preserve the honeypot and current 64 KB request-body limit.
- Preserve the server-side per-IP limit of 10 valid submissions per 15-minute window. Use the Vercel-overwritten `x-real-ip` header, store only an HMAC hash, keep rate-limit state RLS protected, allow its RPC only to `service_role`, and prune inactive keys after one day. Return a generic 429 with a retry-later message when limited; fail closed if rate-limit storage is unavailable.
- Tally remains published until the redesigned deck form is live, one real save is confirmed, and the owner separately agrees to change Tally status.

## Persistence and security

- Continue using the existing Supabase `tokenwork` project and the server-only `SUPABASE_URL` and `SUPABASE_SECRET_KEY` environment variables.
- The existing `research_submissions` row remains one submission per row: audience, version, respondent code, quote permission, answer JSON, separated contact JSON, and creation timestamp.
- RLS stays enabled. Public `anon` and `authenticated` roles receive no access to submission or rate-limit tables. Only the server-side secret calls the submission and rate-limit endpoints.
- Do not collect or persist uploaded files, precise financial statements, government identity numbers, passwords, or authentication credentials.

## Non-goals

- No authentication requirement for the anonymous market research form.
- No document upload, investment solicitation, eligibility decision, or legal-advice workflow.
- No new analytics service or dependency.
- Do not mark Phase 0 issue #2 complete. This work provides a research collection instrument, not the five evidence artifacts required by that issue.

## Verification and acceptance

- All four forms render the shared `18 / Market Research` slide label and consistent deck styling.
- A browser pass confirms mouse-wheel and touch vertical scrolling move the research slide content, do not change the active slide, and can reach the final question and submit action at desktop and phone widths.
- Each audience form shows the intended required and optional fields, proposed answer ranges, and optional contact behavior.
- Browser pass confirms selecting follow-up does not inject a partial phone number, and submitting without a phone remains possible.
- New source captions on slides 02, 03, 04, 10, and 14 link to the exact public sources and open safely in a new tab.
- Unit and API tests cover required fields, answer options, amount/timing bands, invalid input, contact permission, junk text, rate-limit allowance/denial, and fail-closed storage errors.
- `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` pass in `PitchDeck/`.
- A real local API submission using the Supabase `tokenwork` project is confirmed in the table and deleted. Rate-limit test data is also removed after verification.
- Check every linked source URL used by the pitch deck and verify the Vercel preview after the updated branch is deployed.
- Update PR #38's issue relationship from `Closes #2` to `Refs #2`, reply to the review threads as YodHeVauHe, and request a new review; do not merge until required reviews and checks pass.
