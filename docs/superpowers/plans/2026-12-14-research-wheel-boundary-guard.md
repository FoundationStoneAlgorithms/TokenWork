# Research Wheel Boundary Guard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep wheel gestures inside the slide 18 research interaction from navigating the deck at either scroll boundary.

**Architecture:** Add a tested predicate that always keeps wheel gestures originating inside the marked research interaction on the current slide, while delegating other targets to the existing directional scrollability check. Keep the wheel listener passive so the browser retains native scrolling. Separately, correct the inaccurate issue-evidence checklist line in PR #38 without changing its `Refs #2` relationship.

**Tech Stack:** Next.js 16.4.5, React 19, TypeScript, Node built-in test runner, Composio GitHub tools.

**Spec:** `docs/superpowers/specs/2026-12-14-research-wheel-boundary-guard-design.md`

## Global Constraints

- Keep every wheel gesture inside `[data-research-interaction]` from changing the active slide.
- Keep the browser's native scrolling behavior; do not call `preventDefault` or `stopPropagation`.
- Preserve existing scroll-aware behavior for content outside the research interaction.
- Keep issue #2 open and preserve the `Refs #2` relationship.
- Do not change the form, validation, database schema, rate-limit policy, swipe behavior, touch behavior, or keyboard behavior.
- Add no npm dependencies.
- Use the existing Node test runner and Next.js 16.4.5 conventions.
- Preserve unrelated working-tree changes, including `PitchDeck/app/layout.tsx`, `README.md`, icon/logo asset changes, `.zcode/`, and `PitchDeck/public/brand/`.
- Do not commit, push, resolve review threads, post review replies, or request another review without separate authorization.

## Review Focus

1. An upward wheel gesture at the top of the research content stays on slide 18.
2. A downward wheel gesture at the bottom of the research content stays on slide 18.
3. A wheel gesture inside the research interaction while it can scroll remains available to native browser scrolling.
4. Outside the research interaction, a scrollable slide container still keeps in-range vertical gestures away from deck navigation.
5. Outside the research interaction, gestures at a slide-content boundary retain their existing deck-navigation behavior.

---

### Task 1: Guard wheel navigation at research boundaries

**Files:**
- Modify: `PitchDeck/lib/research/navigation.ts`
- Test: `PitchDeck/lib/research/navigation.test.ts`
- Modify: `PitchDeck/components/presentation/presentation.tsx`

**Interfaces:**
- Consumes: `isResearchInteraction(target: unknown): boolean` and `shouldScrollSlideContent(target: unknown, deltaX: number, deltaY: number): boolean`.
- Produces: `shouldKeepWheelInSlide(target: unknown, deltaX: number, deltaY: number): boolean`.
- `shouldKeepWheelInSlide` returns `true` for every target inside the marked research interaction. For all other targets, it returns the result of `shouldScrollSlideContent`.

- [x] **Step 1: Add failing tests for research and ordinary slide boundaries**

In `PitchDeck/lib/research/navigation.test.ts`, extend the typed navigation helper declaration:

```ts
const shouldKeepWheelInSlide = (
  navigation as typeof navigation & {
    shouldKeepWheelInSlide: (
      target: unknown,
      deltaX: number,
      deltaY: number,
    ) => boolean;
  }
).shouldKeepWheelInSlide;
```

Add a test for the top and bottom research boundaries:

```ts
test("keeps research wheel gestures in the slide at both boundaries", () => {
  assert.equal(typeof shouldKeepWheelInSlide, "function");

  for (const [scrollTop, deltaY] of [
    [0, -50],
    [200, 50],
  ] as const) {
    const scrollArea = { scrollTop, scrollHeight: 300, clientHeight: 100 };
    const target = {
      closest: (selector: string) => {
        if (selector === "[data-research-interaction]") return {};
        if (selector === "[data-slide-content]") return scrollArea;
        return null;
      },
    };

    assert.equal(shouldKeepWheelInSlide(target, 0, deltaY), true);
  }
});
```

Add a separate test confirming ordinary slide content still follows directional scrollability:

```ts
test("keeps only in-range ordinary slide gestures away from deck navigation", () => {
  assert.equal(typeof shouldKeepWheelInSlide, "function");

  const scrollArea = { scrollTop: 0, scrollHeight: 300, clientHeight: 100 };
  const target = {
    closest: (selector: string) =>
      selector === "[data-slide-content]" ? scrollArea : null,
  };

  assert.equal(shouldKeepWheelInSlide(target, 0, 50), true);
  assert.equal(shouldKeepWheelInSlide(target, 0, -50), false);
});
```

- [x] **Step 2: Run the new tests and confirm they fail for the missing predicate**

Run from `PitchDeck/`:

```bash
npm test
```

Expected: the two new tests fail because `shouldKeepWheelInSlide` is not yet exported; existing tests continue to pass.

- [x] **Step 3: Implement the predicate and wire it into the wheel handler**

In `PitchDeck/lib/research/navigation.ts`, add:

```ts
export function shouldKeepWheelInSlide(
  target: unknown,
  deltaX: number,
  deltaY: number,
): boolean {
  return (
    isResearchInteraction(target) ||
    shouldScrollSlideContent(target, deltaX, deltaY)
  );
}
```

In `PitchDeck/components/presentation/presentation.tsx`, import `shouldKeepWheelInSlide` instead of calling `shouldScrollSlideContent` directly. Use it in the existing wheel handler condition. Keep the existing accumulator reset and early return unchanged. Do not change the listener options or add event cancellation.

- [x] **Step 4: Run focused and full project verification**

Run from `PitchDeck/`:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

Expected: all four commands pass. The two new regression cases prove that both research boundaries suppress deck navigation; existing boundary tests prove ordinary slide behavior remains directional.

After verification, run from the repository root:

```bash
graphify update .
```

Expected: the local code graph updates successfully.

### Task 2: Correct the PR #38 evidence checklist

**Files:**
- GitHub: pull request `FoundationStoneAlgorithms/TokenWork#38` description

**Interfaces:**
- Consumes: the latest full PR body and the active connected GitHub account `YodHeVauHe`.
- Produces: the same PR body with only the inaccurate issue-evidence checklist line replaced.

- [x] **Step 1: Confirm the exact replacement wording**

Replace this current line:

```text
- [x] Evidence included for every "Done when" item in the linked issue
```

with this proposed line:

```text
- [x] Issue #2 remains open; this PR does not provide the five Phase 0 evidence artifacts required for closure.
```

Obtain explicit user confirmation of this exact wording before the external write.

- [x] **Step 2: Re-read and verify the target before editing**

Use Composio `GITHUB_GET_A_PULL_REQUEST` and `GITHUB_GET_AN_ISSUE` to verify PR #38 is still open, assigned to `YodHeVauHe`, still uses `Refs #2`, and issue #2 remains open. Preserve the complete current body and change only the confirmed checklist line.

Before the GitHub write, verify:

```bash
git config user.name
git config user.email
git config --show-origin --get user.name
git config --show-origin --get user.email
env -u GH_TOKEN -u GITHUB_TOKEN gh api user --jq .login
```

Expected identity: `YodHeVauHe <mugharold@gmail.com>` and GitHub login `YodHeVauHe`. Stop if any value differs.

- [x] **Step 3: Update and verify the PR description**

Use Composio `GITHUB_UPDATE_A_PULL_REQUEST` with the active `YodHeVauHe` connection to update only the PR body, preserving every other section. Re-fetch PR #38 and confirm:

- The confirmed replacement line is present.
- The relation remains `Refs #2` and contains no closing keyword for issue #2.
- The original summary, verification commands, notes, and all other body text are unchanged.
- Issue #2 remains open.

Execution note: The GitHub CLI update first failed with a GraphQL Projects (classic) deprecation error. At the user's explicit direction, the complete PR body was then updated through Composio and read back successfully.

## Completion boundary

Leave all implementation and documentation changes in the working tree. Do not commit, push, resolve review threads, post comments, or request another review unless the user separately authorizes those actions.
