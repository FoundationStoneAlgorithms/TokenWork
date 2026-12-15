import assert from "node:assert/strict";
import { test } from "node:test";
import * as navigation from "./navigation.ts";
import { initialSlideIndex, slidePath, isResearchInteraction } from "./navigation.ts";

const shouldScrollSlideContent = (
  navigation as typeof navigation & {
    shouldScrollSlideContent: (target: unknown, deltaX: number, deltaY: number) => boolean;
  }
).shouldScrollSlideContent;
const shouldKeepWheelInSlide = (
  navigation as typeof navigation & {
    shouldKeepWheelInSlide: (
      target: unknown,
      deltaX: number,
      deltaY: number,
    ) => boolean;
  }
).shouldKeepWheelInSlide;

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

test("keeps vertical wheel gestures in slide content while it can scroll", () => {
  assert.equal(typeof shouldScrollSlideContent, "function");

  const scrollArea = { scrollTop: 40, scrollHeight: 300, clientHeight: 100 };
  const target = {
    closest: (selector: string) => selector === "[data-slide-content]" ? scrollArea : null,
  };

  assert.equal(shouldScrollSlideContent(target, 0, 50), true);
  assert.equal(shouldScrollSlideContent(target, 0, -50), true);
  assert.equal(shouldScrollSlideContent(target, 50, 0), false);
  assert.equal(shouldScrollSlideContent({
    closest: (selector: string) => selector === "[data-slide-content]"
      ? { scrollTop: 200, scrollHeight: 300, clientHeight: 100 }
      : null,
  }, 0, 50), false);
  assert.equal(shouldScrollSlideContent({
    closest: (selector: string) => selector === "[data-slide-content]"
      ? { scrollTop: 0, scrollHeight: 300, clientHeight: 100 }
      : null,
  }, 0, -50), false);
});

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
