import assert from "node:assert/strict";
import test from "node:test";
import { createDeepSeekAdvice, createFallbackAdvice } from "../lib/llm-advisor.ts";

test("fallback advice explains rainy days and waiting booking tasks", () => {
  const advice = createFallbackAdvice({
    plan: [{ day: "Day 1", date: "2026-08-13", weather: "雨", stops: [] }],
    forecast: {
      city: "北京",
      current: { text: "雨", temperatureC: 26, updatedAt: "2026-08-13T08:00:00+08:00" },
      hourly: [],
      daily: [{ date: "2026-08-13", text: "雨", highC: 28, lowC: 22, outdoorScore: 30 }]
    },
    bookingTasks: [{
      id: "booking-1",
      attractionId: "palace-museum",
      attractionName: "故宫博物院",
      status: "waiting_user",
      bookingUrl: "https://example.com",
      reminderAt: "2026-08-12T20:00:00+08:00",
      pauseReason: "captcha"
    }]
  });

  assert.equal(advice.source, "rules");
  assert.match(advice.suggestions.join("\n"), /雨/);
  assert.match(advice.suggestions.join("\n"), /故宫博物院/);
});

test("DeepSeek advice maps JSON model output", async () => {
  const advice = await createDeepSeekAdvice({
    plan: [],
    forecast: {
      city: "北京",
      current: { text: "晴", temperatureC: 27, updatedAt: "2026-08-13T08:00:00+08:00" },
      hourly: [],
      daily: []
    },
    bookingTasks: []
  }, {
    apiKey: "test-key",
    fetcher: async () => new Response(JSON.stringify({
      choices: [{
        message: {
          content: JSON.stringify({
            summary: "行程整体可行。",
            suggestions: ["上午安排户外。", "下午保留机动。"]
          })
        }
      }]
    }), { status: 200 })
  });

  assert.equal(advice?.source, "deepseek");
  assert.equal(advice?.summary, "行程整体可行。");
  assert.deepEqual(advice?.suggestions, ["上午安排户外。", "下午保留机动。"]);
});
