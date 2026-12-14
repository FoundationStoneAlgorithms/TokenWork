# Pitch Deck Research Form Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. This repository has active user edits; preserve them and stage only the files named in each task.

**Goal:** Make the four market research forms feel native to the TokenWork deck and collect concise, comparable Phase 0 evidence without breaking the current Supabase submission protections.

**Architecture:** Keep the question catalogue as the single client/server source of truth, add audience-specific required structured fields and instrument version 2, and preserve optional narrative/contact answers. Render the survey in the standard slide shell and its one native scroll container; keep rate limiting and persistence server-side through Supabase.

**Tech Stack:** Next.js 16.4.5 App Router, React 19, TypeScript, Tailwind CSS 4, Node built-in test runner, Supabase Postgres/Data API, Supabase CLI 2.115.0, GitHub CLI.

**Spec:** `docs/superpowers/specs/2026-12-13-pitch-deck-research-form-redesign-design.md`

## Global Constraints

- Use the existing slide 18 position and the exact standard slide label `18 / Market Research`.
- Keep one continuous form per audience inside the deck's single vertical slide scroller; do not add a nested scroll panel or multi-step wizard.
- Keep four audiences: Founder or Issuer, Investor, Qualified Legal Counsel, and Institution or Partner.
- Require consent and only 1–3 core structured research answers per audience; keep all narrative answers and contact details optional.
- Use broad UGX amount bands with “Not sure” and “Prefer not to say” where specified by the spec.
- Store new submissions as instrument version 2 and preserve existing rows as version 1.
- Keep contact details in the separate `contact` column; never put them in `answers`.
- Keep RLS enabled and deny `anon` and `authenticated` access to both submission and rate-limit tables.
- Rate-limit valid submissions to 10 per IP per 15-minute window; store only an HMAC hash of Vercel’s overwritten `x-real-ip` header and prune inactive hashes after one day.
- Do not collect confidential documents, bank details, national IDs, passwords, uploads, or credentials.
- Add no npm dependencies.
- Leave issue #2 open; the PR relationship must be `Refs #2`, not `Closes #2`.
- Use Node's built-in test runner and retain Next.js 16.4.5 conventions from the local Next docs.
- Preserve unrelated working-tree changes, including `PitchDeck/app/layout.tsx`, `README.md`, existing icon/logo deletions/additions, `.zcode/`, and `PitchDeck/public/brand/`. Stage only this plan's implementation files.
- The current worktree already contains provisional review fixes for rate limiting, phone optionality, scroll containment, and source links. Inspect and preserve them where correct; refine them to the approved spec rather than reverting the worktree.
- Keep Tally published; do not change its status as part of this plan.
- Each commit body uses `Changes` bullets, states `Refs #2` without closing it, and lists the exact verification results run for that task.

## Review Focus

1. Missing, malformed, or spoofed client IP: production submissions fail closed without storing an unhashed IP; test missing and invalid `x-real-ip`.
2. Rate-limit boundary: the database atomically allows at most 10 successful submissions per IP/window; test 10 allowed and the 11th denied.
3. Existing submissions during schema upgrade: current rows receive instrument version 1 and retain their answer/contact data; new requests store version 2.
4. Optional contact behavior: selecting follow-up must not prefill `+256`; a respondent may submit with only name or email and no phone.
5. Long form at viewport boundaries: mouse wheel and touch scroll the slide content at the top, middle, and bottom without changing slide index or trapping the submit action offscreen.

---

### Task 1: Define the evidence-oriented question catalogue and validation

**Files:**
- Modify: `PitchDeck/lib/research/forms.ts`
- Modify: `PitchDeck/lib/research/validation.ts`
- Test: `PitchDeck/lib/research/validation.test.ts`
- Test: `PitchDeck/app/api/research/route.test.ts` (update existing valid fixture to satisfy the new minimum fields)

**Interfaces:**
- `instrumentVersion` is exported as the number `2`.
- `QuestionBase` carries `id`, `section`, `label`, `required`, and optional helper text.
- `ResearchForm.questions` remains the renderer's sole question list.
- `validateSubmission(input)` returns the same `ValidationResult` union and reports missing required answers by question ID.

- [ ] **Step 1: Replace the old “consent only” test with required-answer tests**

Add a test fixture for the minimum valid response from each audience:

```ts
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

function submission(answers: Record<string, unknown> = {}, audience = "founders") {
  return {
    audience,
    answers: {
      ...coreAnswers[audience as keyof typeof coreAnswers],
      ...answers,
    },
    website: "",
  };
}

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

test("allows blank optional narrative and contact answers", () => {
  const result = validateSubmission(submission({
    capital_attempt: "",
    respondent_code: "",
    quote_allowed: "",
    follow_up: "Yes",
    name: "",
    email: "",
    phone: "",
  }));
  assert.equal(result.status, "valid");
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
  ]) {
    assert.equal(validateSubmission(submission({ financing_need_band: band })).status, "valid");
  }
  assert.equal(validateSubmission(submission({ financing_need_band: "UGX 10m" })).status, "invalid");

  for (const band of [
    "Below UGX 5m",
    "UGX 5m to under 25m",
    "UGX 25m to under 100m",
    "UGX 100m to under 500m",
    "UGX 500m to under 1b",
    "UGX 1b or more",
    "Prefer not to say",
  ]) {
    assert.equal(validateSubmission(submission({ ticket_band: band }, "investors")).status, "valid");
  }
  assert.equal(validateSubmission(submission({ ticket_band: "UGX 10m" }, "investors")).status, "invalid");
});

test("accepts declared timing, horizon, and authorization choices only", () => {
  for (const value of ["Within 3 months", "3 to under 6 months", "6 to under 12 months",
    "12 to under 24 months", "24 months or more", "Not sure"]) {
    assert.equal(validateSubmission(submission({ financing_timing: value })).status, "valid");
  }
  for (const value of ["Under 1 year", "1 to under 3 years", "3 to under 5 years",
    "5 years or more", "Not sure"]) {
    assert.equal(validateSubmission(submission({ investment_horizon: value }, "investors")).status, "valid");
  }
  for (const value of ["Currently authorized", "Authorization may be needed", "Not applicable", "Unsure"]) {
    assert.equal(validateSubmission(submission({ authorization_status: value }, "partners")).status, "valid");
  }
  assert.equal(validateSubmission(submission({ financing_timing: "tomorrow" })).status, "invalid");
});
```

Also keep a test that optional narrative, respondent code, quote permission, and contact fields may be blank, plus exact allowed-option boundary tests for amount bands, timing bands, investment horizon, and authorization status.

- [ ] **Step 2: Run the focused test to verify the new requirements fail**

Run: `node --test lib/research/validation.test.ts`

Expected: FAIL because the current form definitions do not expose the new required question IDs and the validator does not enforce required answers.

- [ ] **Step 3: Update the shared question types and four audience definitions**

In `forms.ts`, export `instrumentVersion = 2`; add `required: boolean` and optional `helpText?: string` to the question base type; make the `text()` helper default to `required = false`; add `choice()` and `checkboxes()` constructors that default to optional; mark consent and the audience core fields required. Add short helper text to the amount/ticket band, financing timing, legal feasibility, and authorization questions so people know what each answer means. Mark scales and contact fields optional.

Use these exact IDs:

| Audience | Required IDs | Required choices |
|---|---|---|
| Founders | `sector`, `operating_region`, `financing_need_band` | Sector: Agribusiness/agro-processing, Trade/wholesale/distribution, Manufacturing, ICT/STEM, Professional services, Other. Region: Kampala, Central (excluding Kampala), Eastern, Northern, Western, Outside Uganda. Amount: Below UGX 100m; UGX 100m to under 500m; UGX 500m to under 1b; UGX 1b to under 5b; UGX 5b or more; Not sure; Prefer not to say. Optional timing: Within 3 months; 3 to under 6 months; 6 to under 12 months; 12 to under 24 months; 24 months or more; Not sure. |
| Investors | `investor_type`, `ticket_band`, `investment_horizon` | Type: Individual, Family office, Institutional investor/fund, Diaspora, Angel/early-stage, Other. Ticket: Below UGX 5m; UGX 5m to under 25m; UGX 25m to under 100m; UGX 100m to under 500m; UGX 500m to under 1b; UGX 1b or more; Prefer not to say. Horizon: Under 1 year; 1 to under 3 years; 3 to under 5 years; 5 years or more; Not sure. |
| Counsel | `jurisdiction`, `practice_area`, `equity_feasibility` | Jurisdiction: Uganda, East African Community, Other. Practice area: Capital markets/securities, Corporate/company law, Banking/payments, Tax, Other. Feasibility: Viable as described, Viable with changes, Not viable as described, Insufficient information, Outside my practice. |
| Partners | `organization_type`, `roles`, `authorization_status` | Organization type: Financial institution, Investment firm/fund, Legal/accounting/professional practice, Custodian/CSD, Payment provider/fintech, Public body, Other. Roles: preserve the existing role choices and “none of these”. Status: Currently authorized, Authorization may be needed, Not applicable, Unsure. |

Add these optional questions:

- Founders: `financing_timing`, `use_of_funds`, `financing_routes`, `records`, `pilot_readiness`, and one narrative `capital_attempt`.
- Investors: `instrument_interest`, `evidence_required`, one narrative `investor_evidence`, and `simulation_willingness`.
- Counsel: `equity_classification`, `asset_backed_classification`, `payment_classification`, `licensed_roles`, `approval_gates`, and one narrative `legal_gates`.
- Partners: `service_capabilities`, `pilot_timing`, and one narrative `licensing_constraints`.

Use `choice` and `checkboxes` for categorical data and only one optional `long-text` prompt per audience. Update the questionnaire count assertion to `founders: 16`, `investors: 14`, `counsel: 16`, and `partners: 13`; keep unique IDs per form.

Replace old tests that refer to retired `profile`, `financing_options`, `requested_documents`, `workflow_trust`, `investor_eligibility`, `instrument_classification`, `permitted_entities`, `legal_register`, `distribution_restrictions`, `payment_permissions`, `investor_protections`, `structure_viability`, and `willingness` fields with the exact new IDs above. Keep `capital_attempt`, `investor_evidence`, and `licensing_constraints` as the new optional narrative fields.

- [ ] **Step 4: Enforce the required flag in `validateSubmission`**

After validating and normalizing supplied values, iterate over `form.questions`. For every required question absent from normalized `answers`, add `errors[question.id] = "Please answer this question."`. Keep consent's existing dedicated error, preserve optional blank-answer omission, and continue placing contact answers in `contact`.

- [ ] **Step 5: Re-run the focused tests**

Run: `node --test lib/research/validation.test.ts`

Expected: PASS for all four minimum valid responses, missing required answers, allowed options, blank optional answers, and the existing invalid-shape/junk checks.

- [ ] **Step 6: Update the shared API test fixture**

Change `route.test.ts`'s `valid` payload to include the minimum founder answers: consent, sector `Agriculture and agro-processing`, region `Eastern`, and financing need `UGX 100m to under 500m`. Update the saved-row expectation to include those keys in `answers`; keep contact fields separate.

- [ ] **Step 7: Run the full test suite**

Run: `npm test`

Expected: all API and validation tests pass with the revised field contract.

- [ ] **Step 8: Commit the question-catalogue change**

Stage only `PitchDeck/lib/research/forms.ts`, `PitchDeck/lib/research/validation.ts`, `PitchDeck/lib/research/validation.test.ts`, and `PitchDeck/app/api/research/route.test.ts`.

Commit subject: `Redesign Phase 0 research question sets`

Include the project commit body format with the focused test result.

### Task 2: Add instrument versioning and atomic Supabase rate-limit storage

**Files:**
- Create: Supabase CLI migration under `PitchDeck/supabase/migrations/`
- Modify: `PitchDeck/supabase/research_submissions.sql`
- Test: `PitchDeck/supabase/tests/research_rate_limit.sql`
- Test: `PitchDeck/supabase/tests/research_version_backfill.sql`

**Interfaces:**
- Migration adds `instrument_version smallint not null`, assigns existing rows version 1, and sets the default for later inserts to 2.
- Migration creates `public.research_submission_rate_limits` with an HMAC hash primary key, rolling window start, submission count, and last-seen timestamp.
- `public.check_research_submission_rate_limit(p_ip_hash text)` returns `boolean`, is `SECURITY INVOKER`, validates a 64-character lowercase hex hash, atomically increments/reset counts, allows counts 1–10 per 15 minutes, denies 11+, and deletes inactive rows older than one day.
- Only `service_role` can access the rate-limit table or execute the RPC; RLS is enabled without public policies.

- [ ] **Step 1: Initialize the local Supabase project config if absent**

From `PitchDeck/`, confirm `supabase/config.toml` does not exist, then run:

```bash
supabase init --yes
```

Do not use `--force` or overwrite existing Supabase configuration.

- [ ] **Step 2: Create the migration using the Supabase CLI**

Run:

```bash
supabase migration new research_form_instrument_v2
```

Use the filename printed by the CLI under `PitchDeck/supabase/migrations/`.

- [ ] **Step 3: Write an idempotent baseline-plus-upgrade migration**

The migration must work both on a clean local database and on the existing remote project where `research_submissions` already exists. Start with the existing submission schema using `CREATE TABLE IF NOT EXISTS`, including `instrument_version smallint not null default 1`, then use this upgrade sequence:

```sql
alter table public.research_submissions
  add column if not exists instrument_version smallint not null default 1;

alter table public.research_submissions
  alter column instrument_version set default 2;

do $$
begin
  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conname = 'research_submissions_instrument_version_check'
      and conrelid = 'public.research_submissions'::regclass
  ) then
    alter table public.research_submissions
      add constraint research_submissions_instrument_version_check
      check (instrument_version in (1, 2));
  end if;
end;
$$;
```

The bootstrap part of the migration must be self-contained so `supabase db reset --local` can create an empty project:

```sql
create table if not exists public.research_submissions (
  id uuid primary key default gen_random_uuid(),
  audience text not null check (audience in ('founders', 'investors', 'counsel', 'partners')),
  respondent_code text not null default '' check (char_length(respondent_code) <= 200),
  quote_allowed boolean not null default false,
  answers jsonb not null check (
    jsonb_typeof(answers) = 'object'
    and not (answers ?| array['name', 'email', 'phone'])
  ),
  contact jsonb check (contact is null or jsonb_typeof(contact) = 'object'),
  instrument_version smallint not null default 1,
  created_at timestamptz not null default now()
);
```

After this, add the version column with default 1 if it is missing, then change its default to 2. Enable RLS, revoke `anon`/`authenticated`, and grant the existing service-role permissions in the migration.

Create `public.research_submission_rate_limits` with:

```sql
create table if not exists public.research_submission_rate_limits (
  ip_hash text primary key check (ip_hash ~ '^[a-f0-9]{64}$'),
  window_started_at timestamptz not null,
  submission_count integer not null default 1 check (submission_count > 0),
  last_seen_at timestamptz not null
);
```

Enable RLS; revoke all table privileges from `anon`, `authenticated`, and `public`; grant the required select/insert/update/delete privileges only to `service_role`; add an index on `last_seen_at`.

Create `check_research_submission_rate_limit(text)` as an invoker function with an empty search path. Its `INSERT ... ON CONFLICT DO UPDATE ... RETURNING` must be one atomic operation:

```sql
create or replace function public.check_research_submission_rate_limit(p_ip_hash text)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_now timestamptz := pg_catalog.statement_timestamp();
  v_submission_count integer;
begin
  if p_ip_hash is null or p_ip_hash !~ '^[a-f0-9]{64}$' then
    return false;
  end if;

  insert into public.research_submission_rate_limits as current_limit
    (ip_hash, window_started_at, submission_count, last_seen_at)
  values (p_ip_hash, v_now, 1, v_now)
  on conflict (ip_hash) do update
  set
    window_started_at = case
      when current_limit.window_started_at <= v_now - interval '15 minutes' then v_now
      else current_limit.window_started_at
    end,
    submission_count = case
      when current_limit.window_started_at <= v_now - interval '15 minutes' then 1
      else current_limit.submission_count + 1
    end,
    last_seen_at = v_now
  returning submission_count into v_submission_count;

  delete from public.research_submission_rate_limits
  where last_seen_at < v_now - interval '1 day';

  return v_submission_count <= 10;
end;
$$;
```

Revoke function execution from `public`, `anon`, and `authenticated`; grant it only to `service_role`.

- [ ] **Step 4: Add a rollback-safe SQL regression test**

Create `PitchDeck/supabase/tests/research_rate_limit.sql`:

```sql
begin;
do $$
declare
  v_ip_hash text := repeat('a', 64);
  v_allowed boolean;
  v_attempt integer;
begin
  for v_attempt in 1..10 loop
    select public.check_research_submission_rate_limit(v_ip_hash) into v_allowed;
    if not v_allowed then
      raise exception 'request % should be allowed', v_attempt;
    end if;
  end loop;

  select public.check_research_submission_rate_limit(v_ip_hash) into v_allowed;
  if v_allowed then
    raise exception 'request 11 should be rate limited';
  end if;
end;
$$;
rollback;
```

The transaction rollback leaves no test rate-limit row behind.

Create `research_version_backfill.sql` to simulate upgrading rows from the original version-1 schema inside a rollback-only transaction:

```sql
begin;
alter table public.research_submissions drop column instrument_version;
insert into public.research_submissions (audience, respondent_code, answers, contact)
values (
  'founders',
  'MIGRATION-UPGRADE-TEST',
  '{"consent":["I consent"],"profile":"Synthetic legacy response"}'::jsonb,
  '{"email":"synthetic@example.org"}'::jsonb
);
alter table public.research_submissions
  add column instrument_version smallint not null default 1;
do $$
begin
  if not exists (
    select 1 from public.research_submissions
    where respondent_code = 'MIGRATION-UPGRADE-TEST'
      and instrument_version = 1
      and answers->>'profile' = 'Synthetic legacy response'
      and contact->>'email' = 'synthetic@example.org'
  ) then
    raise exception 'legacy row was not preserved at instrument version 1';
  end if;
end;
$$;
rollback;
```

- [ ] **Step 5: Run the migration against a local database**

Run:

```bash
supabase start
supabase db reset --local
supabase db query --local --file supabase/tests/research_version_backfill.sql
supabase db query --local --file supabase/tests/research_rate_limit.sql
```

Expected: reset applies the migration from an empty local database; the backfill test proves answer/contact values survive an add-column upgrade with version 1; the rate test proves 10 allowed/11th denied; both SQL tests roll back. If Docker is unavailable, record that exact limitation; do not claim local migration verification.

- [ ] **Step 6: Update the bootstrap SQL to match the final schema**

Make `research_submissions.sql` a fresh-project bootstrap snapshot: use `CREATE TABLE IF NOT EXISTS`, include `instrument_version smallint not null default 2`, and include the rate-limit table, RLS, grants, index, and RPC. Keep its grants consistent with the migration; the CLI migration remains the upgrade path for existing projects.

- [ ] **Step 7: Apply and inspect the tracked migration on Supabase**

After local database tests pass, use the connected Composio Supabase `SUPABASE_APPLY_A_MIGRATION` tool with project ref `ubfusqrkameocscysgvh`, the migration name generated by `supabase migration new`, and the exact SQL in that file. Do not use `supabase db push --linked`; the original project database password was not retained. Then use `SUPABASE_LIST_MIGRATION_HISTORY` and `SUPABASE_GET_TABLE_SCHEMAS` to verify the migration is tracked, `instrument_version` exists, and both public tables have RLS enabled. Run a read-only SQL query with `to_regprocedure('public.check_research_submission_rate_limit(text)')` to verify the RPC exists. Run the Supabase security and performance advisors; fix any finding caused by the new objects.

- [ ] **Step 8: Commit the migration and schema regression test**

Stage only the generated migration, both SQL test files, and `PitchDeck/supabase/research_submissions.sql`.

Commit subject: `Version research submissions and limit abuse`

Include local test output or the exact Docker limitation in the commit body.

### Task 3: Version submissions and enforce rate limits in the API

**Files:**
- Modify: `PitchDeck/lib/research/forms.ts`
- Modify: `PitchDeck/lib/research/validation.ts`
- Modify: `PitchDeck/lib/research/store.ts`
- Modify: `PitchDeck/app/api/research/route.ts`
- Test: `PitchDeck/app/api/research/route.test.ts`
- Test: `PitchDeck/lib/research/validation.test.ts`

**Interfaces:**
- `instrumentVersion` is exported from `forms.ts` with value `2`.
- `SubmissionRow` includes `instrument_version: 2`.
- `checkSubmissionRateLimit(ipHash: string): Promise<boolean>` calls `/rest/v1/rpc/check_research_submission_rate_limit`.
- `saveSubmission(row: SubmissionRow): Promise<void>` continues writing a single submission row.
- `POST` uses only a valid Vercel `x-real-ip`; missing/invalid IP in production returns the generic 503 response. Non-production requests without the header use the constant `"local"`.

- [ ] **Step 1: Extend the existing route tests for server-assigned versions and trusted IP handling**

The current worktree already contains tests for a hashed-IP rate check, allowed/denied rate-limit results, and a successful insert. Preserve and re-run those tests. Update the shared valid route fixture with required founder fields (`consent`, `sector`, `operating_region`, `financing_need_band`) and `x-real-ip: 203.0.113.10`.

Add a route test that verifies the saved row contains `instrument_version: 2`, even though the browser payload does not include a version. Keep the existing assertions that the RPC body contains a 64-character lowercase hex `p_ip_hash`, contains no raw IP, and runs before the submission insert. Add a production missing-IP test by temporarily setting `process.env.NODE_ENV = "production"`, removing `x-real-ip`, and setting a spoofed `x-forwarded-for`; assert a generic 503 and zero fetch calls. Restore the environment after each test.

- [ ] **Step 2: Run the focused API test and verify the version assertion fails**

Run: `node --test app/api/research/route.test.ts`

Expected: existing rate-limit tests pass; the new version assertion fails because the current validated row has no server-assigned instrument version.

- [ ] **Step 3: Add `instrument_version` and rate-limit RPC client**

Import the `instrumentVersion` constant from `forms.ts` and include it in the validated `SubmissionRow`; never accept a version supplied by the client. In `store.ts`, add `checkSubmissionRateLimit(ipHash)`, POSTing JSON `{ p_ip_hash: ipHash }` with the same server-only secret, HTTPS-only URL, timeout, no redirects, and no-store behavior as submission saves. Require a successful response with a JSON boolean; throw on any malformed or failed response.

- [ ] **Step 4: Add trusted-IP HMAC and rate-limit handling to the route**

Use `node:crypto` `createHmac("sha256", SUPABASE_SECRET_KEY)` and `node:net` `isIP`. Read only `x-real-ip`, take the first comma-delimited address, trim it, and validate it as an IP. Do not read a client-provided body field or an arbitrary fallback header.

For a valid submission:

```ts
const ipHash = createHmac("sha256", secret).update(clientIp).digest("hex");
if (!(await checkSubmissionRateLimit(ipHash))) {
  return Response.json(
    { error: "Too many submissions. Please try again later." },
    { status: 429, headers: { "Retry-After": "900" } },
  );
}
await saveSubmission(result.row);
```

Keep all rate-limit and save failures fail-closed with a generic 503 response. Preserve the honeypot success/drop behavior and invalid-payload 400 response.

- [ ] **Step 5: Run focused and full unit suites**

Run:

```bash
node --test app/api/research/route.test.ts
npm test
```

Expected: rate allowed calls the RPC then inserts once; rate denied calls only the RPC; invalid/honeypot requests do not insert; all research tests pass.

- [ ] **Step 6: Commit the API and validator changes**

Stage only `forms.ts`, `validation.ts`, `store.ts`, `route.ts`, `route.test.ts`, and `validation.test.ts`.

Commit subject: `Enforce research form version and rate limits`

Include the focused and full test results.

### Task 4: Rebuild the form experience in the native slide shell

**Files:**
- Modify: `PitchDeck/components/slides/18-research.tsx`
- Modify: `PitchDeck/components/research/research-form.tsx`
- Modify: `PitchDeck/components/presentation/presentation.tsx`
- Modify: `PitchDeck/components/presentation/slide.tsx` only if the final layout cannot use the existing component API

**Interfaces:**
- `ResearchSlide` uses the existing `Slide`, `SectionLabel`, and `Reveal` primitives; it does not create a second overflow container.
- The research content is marked with `data-research-interaction`.
- The deck's wheel/touch/key handlers return for targets inside that marker without calling `stopPropagation` or `preventDefault`.
- `QuestionField` receives the definition, answer, required/optional status, field error, and change callback.

- [ ] **Step 1: Record the failing browser scroll assertion before changing the layout**

The current PR head has already reproduced this failure in Chrome at 1280×800: the nested panel had equal `scrollHeight` and `clientHeight` of 2255px while the outer slide scroller was 800px high with 2478px of content. Re-run against the current preview/build before changing the layout. In DevTools Console, save the native slide-scroller position:

```js
window.researchScrollStart = document.querySelector("[data-slide-content]").scrollTop;
```

Use the mouse wheel over the form and then run:

```js
console.assert(
  document.querySelector("[data-slide-content]").scrollTop > window.researchScrollStart,
  "research slide should scroll vertically",
);
console.assert(
  document.querySelector('.slide-frame[data-state="active"]')?.id === "research",
  "scrolling the form must not change slides",
);
```

Expected before the layout fix: the scroll assertion fails because the nested card has no internal scroll range and stops the browser event. This is a manual red test because the repo has no browser-test runner and the bug depends on actual CSS layout.

- [ ] **Step 2: Make `18-research.tsx` use the normal slide structure**

Render `SectionLabel index="18" title="Market Research"` with the same `Reveal` wrapper used by other slides. Remove the bounded dark panel and all viewport-height calculations. Put the audience picker and full questionnaire in the normal `Slide` content flow.

- [ ] **Step 3: Make the research content use only the slide-native scroller**

Remove `overflow-y-auto`, fixed-height, `onWheelCapture`, `onTouchStartCapture`, `onTouchMoveCapture`, `onTouchEndCapture`, and local key propagation handlers from `ResearchFormPanel`. Keep `data-research-interaction` on its root. Leave wheel/touch/keyboard events to bubble so browser scrolling works; the deck-level `isResearchInteraction` checks prevent slide changes.

Remove only the temporary `contentClassName`/bounded-layout API from `Slide` if no other slide uses it. Do not change default slide padding, centering, or scrolling for the other slides.

- [ ] **Step 4: Match the deck’s visual hierarchy and responsive controls**

Replace the standalone “Independent market research” banner with a concise purpose statement, voluntary/non-offer and no-sensitive-data notice, and `About you`, audience-specific, and optional follow-up groups below the standard section pill. Show an estimated completion time based on the final question count and confirm the estimate in the usability pass. Style the audience picker and form sections with existing `editorial-card`, line, gold, smoke/fog, mono, and display tokens. Add explicit required/optional labels and concise helper text. Keep the top slide label in normal deck flow; do not pin it in a custom toolbar. Use one column on phone widths and the existing desktop grid where space allows.

- [ ] **Step 5: Show validation and follow-up state professionally**

Render field-level errors adjacent to controls, set `aria-invalid` and `aria-describedby`, and use required labels from the question definition. Do not put `+256` into the answer value when follow-up is selected; retain a phone placeholder only. Keep entered answers after server failures and explain 429 responses without clearing the form.

- [ ] **Step 6: Run static checks**

Run: `npm run typecheck && npm run lint`

Expected: both pass without adding dependencies or changing non-research slides.

- [ ] **Step 7: Repeat the browser scroll assertion**

Repeat the same two DevTools assertions after the change. Expected: the slide-scroller `scrollTop` increases when scrolling the long form, and the active slide stays `research`. Repeat with a touch scroll at 390×844.

- [ ] **Step 8: Commit the slide-native experience**

Stage only `PitchDeck/components/slides/18-research.tsx`, `PitchDeck/components/research/research-form.tsx`, `PitchDeck/components/presentation/presentation.tsx`, and `PitchDeck/components/presentation/slide.tsx` if changed.

Commit subject: `Make research forms native to the deck`

Include typecheck and lint results.

### Task 5: Link deck citations

**Files:**
- Create or modify: `PitchDeck/components/presentation/source-link.tsx`
- Modify: `PitchDeck/components/slides/02-problem.tsx`
- Modify: `PitchDeck/components/slides/03-opportunity.tsx`
- Modify: `PitchDeck/components/slides/04-validation.tsx`
- Modify: `PitchDeck/components/slides/10-legal.tsx`
- Modify: `PitchDeck/components/slides/14-why-now.tsx`

**Interfaces:**
- `SourceLink({ href, children })` renders an external source anchor with `target="_blank"` and `rel="noopener noreferrer"`.
- Every new citation on slides 02, 03, 04, 10, and 14 uses an exact public source URL; do not render source labels as plain text.

- [ ] **Step 1: Pin source links in the slide code**

Use the exact sources already verified from the design/plan:

| Citation | URL |
|---|---|
| GROW/MGLSD 2025 | `https://grow.go.ug/uganda-moves-to-expand-financing-for-women-entrepreneurs/` |
| CMA, Beyond Coffee and Gold | `https://cmauganda.co.ug/2026/07/06/beyond-coffee-and-gold-how-capital-markets-can-power-ugandas-export-revolution/` |
| CMA, Unlocking Long-Term Financing Potential | `https://cmauganda.co.ug/2026/07/15/capital-markets-unlocking-ugandas-long-term-financing-potential-for-sustainable-economic-transformation/` |
| Offer of Securities Regulations 2025 | `https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=Y9XcICWu9x793KBs0kDuNg,,` |
| Licensing and Approval Regulations 2025 | `https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=qwbi08pNmcU7NpJqN2F4Kw,,` |
| Conduct of Business Regulations 2025 | `https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=o18XUbqfA5DqtJroxzOeuQ,,` |
| Securities Central Depositories Act | `https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=KkU0Ky2Uo38o5ZbHJABuNA,,` |
| GSS Bond Guidelines 2026 exposure | `https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=3dW1360KJiqQqCXxIubLtQ,,` |
| ESG Disclosure Guidelines 2026 exposure | `https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=RoM5reUEq4Bog6WcIdtoaw,,` |
| Civil Penalties Regulations 2026 exposure | `https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=rkzY3LuqBE9R-QPh0IYmJA,,` |
| Oteh, SEC Nigeria research paper | `https://cmauganda.co.ug/wp-content/plugins/download-attachments/includes/download.php?id=QyUkhuDdjbMbTLgcg5sebw,,` |
| Rust ownership and memory safety | `https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html` |
| Solana transactions and fees | `https://solana.com/docs/core/transactions` and `https://solana.com/docs/core/fees` |

- [ ] **Step 2: Check the source URL labels**

Run: `npm run lint && npm run typecheck`

Expected: both pass. Re-run the public URL checks for the CMA, GROW, Rust, and direct CMA download links. Solana may return HTTP 429 to automated fetch; keep the official documentation links and report that limitation if it remains blocked.

- [ ] **Step 3: Commit the citation changes**

Stage only the shared source-link component and the five citation slide files. Do not stage current edits to `PitchDeck/app/layout.tsx`, `README.md`, icon/logo assets, `.zcode/`, or any other files.

Commit subject: `Link pitch deck research sources`

Include lint/typecheck and URL-check results.

### Task 6: Browser, end-to-end, PR, and main-branch verification

**Files:**
- Test: all `PitchDeck/lib/research/*.test.ts`
- Test: `PitchDeck/app/api/research/route.test.ts`
- Modify: `docs/superpowers/specs/2026-12-13-pitch-deck-research-forms-design.md` to mark its UI/content details as superseded by the approved redesign spec
- Runtime: local PitchDeck build and the existing Supabase `tokenwork` project
- External: PR #38 under `YodHeVauHe`

**Interfaces:**
- The browser starts at `/research?audience=founders`, selects a predefined audience, and submits to `POST /api/research`.
- A successful response creates one row with `instrument_version = 2`, answer JSON without contact fields, and contact data only when follow-up permission was granted.
- At the 11th valid attempt from the same synthetic test IP in the 15-minute window, the API returns 429 and creates no submission row.

- [ ] **Step 1: Run the complete local check suite**

Run in `PitchDeck/`:

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

Expected: all commands exit 0. Keep the command output for the PR verification section.

- [ ] **Step 2: Verify slide-native mouse-wheel scrolling**

Run the production build with `npm start -- -p 3005`. In Chrome DevTools Protocol at 1280×800, navigate to `/research?audience=founders`, dispatch vertical wheel events over the question content, and verify:

```js
const scroller = document.querySelector("[data-slide-content]");
scroller.scrollHeight > scroller.clientHeight;
scroller.scrollTop > 0;
document.querySelector('.slide-frame[data-state="active"]')?.id === "research";
```

Scroll to the bottom and confirm the submit button is reachable, the slide remains `research`, and the outer page does not steal the gesture.

- [ ] **Step 3: Verify touch scrolling and phone layout**

Use Chrome DevTools Protocol with mobile emulation at 390×844. Dispatch a vertical touch sequence over the form, verify `[data-slide-content].scrollTop` increases, and verify `.slide-frame[data-state="active"]` still has id `research`. Confirm all controls fit the viewport width and the footer can be reached without horizontal overflow. Repeat direct navigation for `?audience=founders`, `investors`, `counsel`, `partners`, and an unknown key; each valid key must show its own title and the unknown key must show the audience cards.

- [ ] **Step 4: Verify optional phone and form validations in the browser**

Select follow-up “Yes” and assert the phone field value is empty. Submit with a valid email and no phone and confirm the form accepts it. Then submit one missing required field, an invalid choice, and an incomplete phone value; confirm submission is blocked and field errors are visible. Confirm an optional blank narrative does not block submission.

- [ ] **Step 5: Apply the schema migration and run a real rate-limit/save check**

Apply the tracked migration to the existing `tokenwork` project through the Supabase migration tool, after local migration tests and security review. Verify:

```sql
select instrument_version, count(*)
from public.research_submissions
group by instrument_version;

select relrowsecurity
from pg_class
where oid = 'public.research_submission_rate_limits'::regclass;
```

Send one synthetic local API submission with a test `x-real-ip` and respondent code. Confirm the endpoint returns success, the row has `instrument_version = 2`, contact data is separate, and the hashed-IP rate-limit record was created. Delete only this synthetic row and its hashed-IP rate-limit record. The 10-allowed/11th-denied boundary is verified against the local database by `research_rate_limit.sql` and the route unit test; do not generate bulk test submissions against the remote project.

- [ ] **Step 6: Update the knowledge graph after checks**

Run from the repository root: `graphify update .`

Expected: code graph updates from changed files or reports no relevant changes.

- [ ] **Step 7: Stage and commit only PR-scoped files**

Before staging and before every commit/push, verify `git config user.name`, `git config user.email`, repo-local `user.*`, and `env -u GH_TOKEN -u GITHUB_TOKEN gh api user --jq .login`. They must match `YodHeVauHe <mugharold@gmail.com>` / `YodHeVauHe`. Preserve all unrelated edits named in Global Constraints.

Update the earlier research-form spec status to point to the redesign spec. Stage only the remaining PR-scoped design/spec/plan files plus files explicitly listed in Tasks 1–5. Use one commit per task with the repository’s subject-plus-body-plus-verification format. Verify each pushed commit author from the GitHub API.

- [ ] **Step 8: Push the branch and correct PR tracking**

Push `pitch-deck-research-forms` to its existing upstream. Verify the pushed head author through the GitHub API. Re-confirm the GitHub CLI account is `YodHeVauHe`, then read and update only the issue relationship while preserving the rest of the PR body:

```bash
env -u GH_TOKEN -u GITHUB_TOKEN gh pr view 38 --json body --jq .body > /tmp/opencode/pr-38-body.md
sed -i 's/Closes #2/Refs #2/' /tmp/opencode/pr-38-body.md
env -u GH_TOKEN -u GITHUB_TOKEN gh pr edit 38 --body-file /tmp/opencode/pr-38-body.md
```

Verify the resulting body contains `Refs #2` and no closing keyword.

- [ ] **Step 9: Reply to the review and request another review**

Reply separately to the three current inline threads, mentioning `@NzeNdiWamanyi`:

```bash
env -u GH_TOKEN -u GITHUB_TOKEN gh api repos/FoundationStoneAlgorithms/TokenWork/pulls/38/comments/4905765439/replies \
  -f body='@NzeNdiWamanyi I replaced the plain source captions with direct links to the CMA article and draft PDFs, GROW publication, and Oteh research paper. Related citations on slides 02, 03, 10, and 14 now link to their sources.'

env -u GH_TOKEN -u GITHUB_TOKEN gh api repos/FoundationStoneAlgorithms/TokenWork/pulls/38/comments/4905765442/replies \
  -f body='@NzeNdiWamanyi Follow-up no longer fills the phone field with +256. The phone stays empty and optional; follow-up with email and no phone remains valid, while malformed non-empty phone values are rejected.'

env -u GH_TOKEN -u GITHUB_TOKEN gh api repos/FoundationStoneAlgorithms/TokenWork/pulls/38/comments/4905765447/replies \
  -f body='@NzeNdiWamanyi I added an atomic server-side limit of 10 valid submissions per Vercel client IP per 15 minutes. The database stores an HMAC hash, protects the rate table with RLS, grants its RPC only to service_role, and prunes inactive hashes.'
```

Post a top-level PR comment mentioning `@NzeNdiWamanyi` for review summary id `6321686019`, noting that the PR relation now says `Refs #2` because it does not deliver Phase 0's five required evidence artifacts. Do not resolve threads on the reviewer's behalf. Request another review from `NzeNdiWamanyi` and verify the request and reply authors in GitHub.

- [ ] **Step 10: Recheck PR gates and integrate to main only when eligible**

Run `gh pr checks 38` and `gh pr view 38 --json state,reviewDecision,mergeStateStatus,headRefOid,statusCheckRollup`. Confirm PR #38 is open, the latest `YodHeVauHe` head is reviewed, all blocking threads are resolved by the reviewer, all required checks pass, and GitHub reports the PR mergeable. If any gate is pending or blocked, leave the PR open and report the exact blocker. If all gates pass, merge using the repository’s allowed/default method, verify the merge commit and merge actor, and confirm the branch is on `main`.

---

## Execution notes

- The current branch is `pitch-deck-research-forms` and PR #38 targets `main`.
- The spec commit `833c8ce` is local and not pushed. Include it in the branch update only after the owner approves this implementation plan.
- Several existing product-code changes are already uncommitted from the review follow-up. Inspect and preserve them; do not overwrite or blindly restage them.
- The working tree also contains independent user edits to layout/README/brand assets and `.zcode/`; none belong in the redesign commits.
- Do not close issue #2. Its Done-when requirements still require five Phase 0 evidence artifacts.
