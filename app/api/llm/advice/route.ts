import { NextResponse } from "next/server";
import { bookingTasks } from "../../../../lib/booking";
import { createDeepSeekAdvice, createFallbackAdvice } from "../../../../lib/llm-advisor";
import { getLocalAttractionFallback } from "../../../../lib/plan-sources";
import { generatePlan } from "../../../../lib/planner";
import { createTripDays, getForecastForCity, splitNames } from "../../../../lib/trip-input";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city")?.trim() || "\u5317\u4eac";
  const startDate = searchParams.get("startDate")?.trim();
  const endDate = searchParams.get("endDate")?.trim();
  const mustVisit = searchParams.get("mustVisit")?.trim();
  const weather = await getForecastForCity(city);
  const plan = generatePlan({
    days: createTripDays(startDate, endDate),
    attractions: getLocalAttractionFallback(city),
    forecast: weather.forecast,
    mustVisitNames: splitNames(mustVisit)
  });
  const input = { plan, forecast: weather.forecast, bookingTasks };
  const deepSeekKey = process.env.DEEPSEEK_API_KEY;
  let fallbackReason = deepSeekKey ? "DeepSeek 未返回可用内容" : "未配置 DeepSeek API Key";

  if (deepSeekKey) {
    try {
      const advice = await createDeepSeekAdvice(input, {
        apiKey: deepSeekKey,
        baseUrl: process.env.DEEPSEEK_BASE_URL,
        model: process.env.DEEPSEEK_MODEL
      });

      if (advice) {
        return NextResponse.json({ advice, provider: "deepseek" });
      }
    } catch {
      fallbackReason = "DeepSeek 请求失败";
      // ponytail: rules keep the panel useful when the model provider fails.
    }
  }

  return NextResponse.json({ advice: createFallbackAdvice(input), provider: "rules", fallbackReason });
}
