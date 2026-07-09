import assert from "node:assert/strict";
import test from "node:test";
import { getLocalAttractionFallback } from "../lib/plan-sources.ts";

test("local fallback only returns attractions from the requested city", () => {
  assert.equal(getLocalAttractionFallback("上海").length, 0);
  assert.ok(getLocalAttractionFallback("北京").length > 0);
});
