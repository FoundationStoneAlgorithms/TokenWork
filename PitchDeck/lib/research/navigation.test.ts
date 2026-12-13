import assert from "node:assert/strict";
import { test } from "node:test";
import { initialSlideIndex, slidePath, isResearchInteraction, stopResearchGesture } from "./navigation.ts";

const ids = ["cover", "closing", "research"];
test("resolves research and existing named, numeric, and legacy links", () => {
  for (const [pathname, hash, expected] of [
    ["/research", "", 2], ["/RESEARCH/", "", 2], ["/3", "", 2],
    ["/", "#closing", 1], ["/", "", 0], ["/unknown", "", 0], ["/99", "", 0],
  ] as const) assert.equal(initialSlideIndex(pathname, hash, ids), expected);
});

test("keeps audience query parameters when the deck synchronizes its address", () => {
  assert.equal(slidePath("research", "?audience=investors"), "/research?audience=investors");
  assert.equal(slidePath("research", "?audience=unknown"), "/research?audience=unknown");
  assert.equal(slidePath("cover", "?audience=founders"), "/?audience=founders");
  assert.equal(slidePath("closing", ""), "/closing");
});

test("only a marked interaction region pauses presentation gestures", () => {
  const inside = { closest: (selector: string) => selector === "[data-research-interaction]" ? {} : null };
  const outside = { closest: () => null };
  assert.equal(isResearchInteraction(inside), true);
  assert.equal(isResearchInteraction(outside), false);
  assert.equal(isResearchInteraction(null), false);
  assert.equal(isResearchInteraction({}), false);
});

test("research gestures stop before they can drive slide navigation", () => {
  let stopped = false;
  const event = {
    target: { closest: (selector: string) => selector === "[data-research-interaction]" ? {} : null },
    stopPropagation: () => {
      stopped = true;
    },
  };

  assert.equal(stopResearchGesture(event), true);
  assert.equal(stopped, true);
  assert.equal(stopResearchGesture({ target: { closest: () => null }, stopPropagation: () => assert.fail("should not stop outside gestures") }), false);
});
