import assert from "node:assert/strict";
import test from "node:test";
import { estimateRouteLeg, mapAmapRouteLeg, summarizeRouteLegs } from "../lib/amap-routes.ts";

test("maps Amap driving route into a route leg", () => {
  const leg = mapAmapRouteLeg({
    status: "1",
    route: {
      paths: [{ distance: "1200", duration: "600" }]
    }
  }, "故宫博物院", "景山公园");

  assert.deepEqual(leg, {
    from: "故宫博物院",
    to: "景山公园",
    distanceMeters: 1200,
    durationSeconds: 600
  });
});

test("summarizes route legs", () => {
  const summary = summarizeRouteLegs([
    { from: "A", to: "B", distanceMeters: 1000, durationSeconds: 300 },
    { from: "B", to: "C", distanceMeters: 500, durationSeconds: 120 }
  ], "amap");

  assert.equal(summary.distanceMeters, 1500);
  assert.equal(summary.durationSeconds, 420);
  assert.equal(summary.source, "amap");
});

test("estimates a local route leg from coordinates", () => {
  const leg = estimateRouteLeg({
    from: { name: "故宫博物院", coordinates: { lat: 39.9163, lng: 116.3972 } },
    to: { name: "景山公园", coordinates: { lat: 39.9251, lng: 116.3965 } }
  });

  assert.equal(leg?.from, "故宫博物院");
  assert.equal(leg?.to, "景山公园");
  assert.ok((leg?.distanceMeters ?? 0) > 1000);
});
