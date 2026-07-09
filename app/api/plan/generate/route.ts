import { NextResponse } from "next/server";
import { searchAmapPlaces } from "../../../../lib/amap-places";
import { estimateRouteLeg, getAmapRouteLeg, summarizeRouteLegs } from "../../../../lib/amap-routes";
import { getLocalAttractionFallback } from "../../../../lib/plan-sources";
import { generatePlan } from "../../../../lib/planner";
import type { PlannedDay } from "../../../../lib/planner";
import { createTripDays, getForecastForCity, placeToAttraction, splitNames } from "../../../../lib/trip-input";
import type { Attraction } from "../../../../lib/travel-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city")?.trim() || "\u5317\u4eac";
  const startDate = searchParams.get("startDate")?.trim();
  const endDate = searchParams.get("endDate")?.trim();
  const mustVisit = searchParams.get("mustVisit")?.trim();
  const mustVisitNames = splitNames(mustVisit);
  const tripDays = createTripDays(startDate, endDate);
  const weather = await getForecastForCity(city);
  const liveAttractions = await searchLiveAttractions(city, mustVisitNames, searchParams.get("preferences")?.trim());
  const planAttractions = dedupeAttractions([...liveAttractions, ...getLocalAttractionFallback(city)]);
  const plan = await attachRouteSummaries(generatePlan({
    days: tripDays,
    attractions: planAttractions,
    forecast: weather.forecast,
    mustVisitNames
  }));

  return NextResponse.json({ plan, weather: weather.forecast, weatherSource: weather.source });
}

async function searchLiveAttractions(city: string, mustVisitNames: string[], preferences?: string | null) {
  if (!process.env.AMAP_WEB_KEY) {
    return [];
  }

  try {
    const groups = await Promise.allSettled(buildRecommendationKeywords(mustVisitNames, preferences).map((keyword) => searchAmapPlaces({
      city,
      keyword,
      key: process.env.AMAP_WEB_KEY!,
      offset: 8
    })));
    return groups.flatMap((group) => group.status === "fulfilled" ? group.value : []).map(placeToAttraction);
  } catch {
    return [];
  }
}

function buildRecommendationKeywords(mustVisitNames: string[], preferences?: string | null) {
  const keywords = [...mustVisitNames];
  const text = preferences ?? "";

  if (/(?:\u4eb2\u5b50|\u5b69\u5b50|\u513f\u7ae5)/.test(text)) {
    keywords.push("\u4eb2\u5b50\u666f\u70b9", "\u516c\u56ed");
  }
  if (/(?:\u5ba4\u5185|\u5c11\u8d70\u8def|\u96e8)/.test(text)) {
    keywords.push("\u535a\u7269\u9986", "\u7f8e\u672f\u9986");
  }
  if (/(?:\u5386\u53f2|\u6587\u5316|\u53e4\u8ff9)/.test(text)) {
    keywords.push("\u5386\u53f2\u666f\u70b9", "\u535a\u7269\u9986");
  }
  keywords.push("\u666f\u70b9", "\u535a\u7269\u9986", "\u516c\u56ed");

  return Array.from(new Set(keywords.filter(Boolean))).slice(0, 6);
}

function dedupeAttractions(items: Attraction[]) {
  return Array.from(new Map(items.map((item) => [item.name, item])).values());
}

async function attachRouteSummaries(plan: PlannedDay[]): Promise<PlannedDay[]> {
  return Promise.all(plan.map(async (day) => {
    const pairs = day.stops.slice(0, -1).map((stop, index) => ({
      from: stop.attraction,
      to: day.stops[index + 1].attraction
    }));
    const legs = await Promise.all(pairs.map(async (pair) => {
      if (process.env.AMAP_WEB_KEY) {
        try {
          return await getAmapRouteLeg({ key: process.env.AMAP_WEB_KEY, ...pair }) ?? estimateRouteLeg(pair);
        } catch {
          // ponytail: local estimate is enough when Amap route lookup fails.
        }
      }

      return estimateRouteLeg(pair);
    }));
    const routeLegs = legs.filter((leg): leg is NonNullable<typeof leg> => Boolean(leg));

    return routeLegs.length > 0
      ? { ...day, routeSummary: summarizeRouteLegs(routeLegs, process.env.AMAP_WEB_KEY ? "amap" : "local") }
      : day;
  }));
}
