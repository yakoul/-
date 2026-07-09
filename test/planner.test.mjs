import assert from "node:assert/strict";
import test from "node:test";
import { generatePlan } from "../lib/planner.ts";

const source = { label: "官方入口", url: "https://example.com", kind: "official" };

test("rainy days prefer indoor attractions and keep source links", () => {
  const plan = generatePlan({
    days: [{ day: "Day 1", date: "2026-08-12" }],
    attractions: [
      { id: "park", city: "北京", name: "户外公园", bookingRequired: false, weatherFit: "outdoor", sources: [source] },
      { id: "museum", city: "北京", name: "室内博物馆", bookingRequired: true, weatherFit: "indoor", sources: [source] }
    ],
    forecast: {
      city: "北京",
      current: { text: "雨", temperatureC: 26, updatedAt: "2026-08-12T08:00:00+08:00" },
      hourly: [],
      daily: [{ date: "2026-08-12", text: "雨", highC: 28, lowC: 22, outdoorScore: 30 }]
    }
  });

  assert.equal(plan[0].stops[0].attraction.name, "室内博物馆");
  assert.equal(plan[0].stops[0].attraction.sources.length, 1);
});

test("multi-day plans do not duplicate attractions", () => {
  const plan = generatePlan({
    days: [
      { day: "Day 1", date: "2026-08-12" },
      { day: "Day 2", date: "2026-08-13" }
    ],
    attractions: [
      { id: "a", city: "北京", name: "A", bookingRequired: false, weatherFit: "outdoor", sources: [source] },
      { id: "b", city: "北京", name: "B", bookingRequired: false, weatherFit: "indoor", sources: [source] },
      { id: "c", city: "北京", name: "C", bookingRequired: false, weatherFit: "outdoor", sources: [source] },
      { id: "d", city: "北京", name: "D", bookingRequired: false, weatherFit: "indoor", sources: [source] }
    ],
    forecast: {
      city: "北京",
      current: { text: "晴", temperatureC: 26, updatedAt: "2026-08-12T08:00:00+08:00" },
      hourly: [],
      daily: [
        { date: "2026-08-12", text: "晴", highC: 30, lowC: 20, outdoorScore: 80 },
        { date: "2026-08-13", text: "雨", highC: 28, lowC: 22, outdoorScore: 30 }
      ]
    }
  });

  const ids = plan.flatMap((day) => day.stops.map((stop) => stop.attraction.id));
  assert.deepEqual(ids, ["a", "c", "b", "d"]);
});

test("must-visit attractions are prioritized", () => {
  const plan = generatePlan({
    days: [{ day: "Day 1", date: "2026-08-12" }],
    mustVisitNames: ["故宫"],
    attractions: [
      { id: "park", city: "北京", name: "户外公园", bookingRequired: false, weatherFit: "outdoor", sources: [source] },
      { id: "palace", city: "北京", name: "故宫博物院", bookingRequired: true, weatherFit: "indoor", sources: [source] }
    ],
    forecast: {
      city: "北京",
      current: { text: "晴", temperatureC: 26, updatedAt: "2026-08-12T08:00:00+08:00" },
      hourly: [],
      daily: [{ date: "2026-08-12", text: "晴", highC: 30, lowC: 20, outdoorScore: 90 }]
    }
  });

  assert.equal(plan[0].stops[0].attraction.name, "故宫博物院");
});
