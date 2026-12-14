# Research Wheel Boundary Guard Design

## Status

Draft for review.

## Context

The approved research-form design requires wheel gestures inside the marked
research interaction to remain on slide 18 while the browser scrolls the
slide-native content. The current presentation handler only suppresses deck
navigation while a slide content container can scroll in the gesture
direction. At the top or bottom boundary, that predicate returns false and
the same gesture can advance or reverse the deck.

The current PR head already includes the other reviewed changes:

- Citation captions use `SourceLink` with their source URLs.
- The optional phone answer starts empty; `+256` is only a placeholder.
- Research submissions use a server-side, database-backed rate-limit RPC.
- The pull request references issue #2 with `Refs #2`, keeping the issue open
  until its five evidence artifacts are validated.

## Goals

- Keep every vertical wheel gesture originating inside the research
  interaction from changing the active slide, including at both scroll
  boundaries.
- Preserve the browser's native scrolling behavior.
- Keep existing scroll-aware deck behavior for content outside the research
  interaction.
- Add deterministic regression coverage for upward motion at the top and
  downward motion at the bottom.
- Correct the PR description's inaccurate claim that this PR includes all
  issue #2 completion evidence.

## Non-goals

- Change swipe, touch, keyboard, or ordinary slide navigation behavior.
- Change the research form, validation, database schema, or rate-limit policy.
- Close issue #2, resolve review threads, push commits, or request another
  review.
- Modify unrelated working-tree changes.

## Design

Add a focused wheel-navigation predicate in the research navigation module.
It returns true whenever the wheel target is inside the marked research
interaction, without checking the interaction's current scroll position.
Outside that interaction, it delegates to the existing directional
scrollability check for ordinary slide content.

The presentation wheel handler uses this predicate to reset its accumulated
wheel delta and return before applying the deck's navigation threshold. The
listener remains passive and does not call `preventDefault` or
`stopPropagation`; the browser continues to scroll the slide-native content
normally. At a boundary the browser's scroll position stays put, but the deck
does not interpret the gesture as navigation.

The PR description keeps its existing `Refs #2` relationship and replaces
the inaccurate checked evidence item with wording that makes clear this PR
does not satisfy issue #2's evidence-dependent completion criteria.

## Alternatives considered

1. **Recommended: suppress deck navigation for all wheel targets inside the
   marked research interaction.** This directly matches the approved
   requirement and leaves native scrolling untouched.
2. **Treat the research scroller as scrollable at its boundaries.** This
   would overload a scrollability predicate with navigation policy and could
   hide boundary behavior from other callers.
3. **Stop propagation or prevent default inside the form.** This would
   interfere with native scrolling and conflict with the existing design.

## Files and verification

- `PitchDeck/lib/research/navigation.ts`: add the focused predicate.
- `PitchDeck/lib/research/navigation.test.ts`: cover top and bottom research
  boundaries and preserve existing non-research boundary behavior.
- `PitchDeck/components/presentation/presentation.tsx`: use the new
  predicate before accumulating wheel delta.
- Pull request #38 description: clarify that the Phase 0 completion evidence
  remains outstanding.

Run the PitchDeck test suite, lint, typecheck, and production build. Also
verify that only the intended PR description fields change and preserve all
unrelated local edits.
