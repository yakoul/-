import assert from "node:assert/strict";
import test from "node:test";
import { createTripDays, splitNames } from "../lib/trip-input.ts";

test("creates trip days without timezone drift", () => {
  assert.deepEqual(createTripDays("2026-08-12", "2026-08-14").map((day) => day.date), [
    "2026-08-12",
    "2026-08-13",
    "2026-08-14"
  ]);
});

test("splits must-visit names", () => {
  assert.deepEqual(splitNames("故宫, 景山、国博"), ["故宫", "景山", "国博"]);
});

test("limits must-visit names to five", () => {
  assert.deepEqual(splitNames("A B C D E F"), ["A", "B", "C", "D", "E"]);
});
