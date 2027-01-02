// Unit tests for the story's pictures and figures. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import CFG from "../js/config.js";
import { sunsFor, onScale } from "../js/story.js";

test("sunsFor: ten suns, lit to the nearest half", () => {
  assert.deepEqual(sunsFor(4), [1, 1, 1, 1, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(sunsFor(5.6), [1, 1, 1, 1, 1, 0.5, 0, 0, 0, 0]);
  assert.equal(sunsFor(12).length, 10);
});

test("onScale: from the top down", () => {
  assert.equal(onScale(3, 3, -8), 0);
  assert.equal(onScale(-8, 3, -8), 100);
  assert.ok(onScale(1.5, 3, -8) < onScale(0, 3, -8));
});

test("the story's figures support its words", () => {
  const S = CFG.story;
  assert.equal(Math.round(S.hotDays.at15), 4);              // "About 4 times"
  assert.ok(S.hotDays.at20 > 5 && S.hotDays.at20 < 6);      // "5 to 6"
  assert.equal(S.land.land.toFixed(1), "2.0");              // "Land is already 2°C hotter"
  assert.ok(Math.abs(S.land.land / S.land.sea - 2) < 0.15); // "about twice as fast"
  assert.ok(S.cause.people / S.cause.seen > 0.95);          // "practically all of it"
  assert.ok(S.policies.now < S.policies.then && S.policies.now > 2);   // "Yes, but not enough"
});
