import { NextResponse } from "next/server";
import { searchAmapPlaces } from "../../../../lib/amap-places";
import { buildPlaceSources } from "../../../../lib/trip-input";
import { places, type Place } from "../../../../lib/travel-data";

export async function GET(request: Request) {
  const key = process.env.AMAP_WEB_KEY;
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city")?.trim() || "\u5317\u4eac";
  const mustVisit = searchParams.get("mustVisit")?.trim();
  const preferences = searchParams.get("preferences")?.trim() ?? "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  if (key) {
    const groups = await Promise.allSettled(buildKeywords(mustVisit, preferences).map((keyword) => searchAmapPlaces({
      city,
      keyword,
      key,
      offset: 8,
      page
    })));
    const amapPlaces = groups.flatMap((group) => group.status === "fulfilled" ? group.value : []);
    const results = withSources(amapPlaces);

    if (results.length > 0) {
      return NextResponse.json({ results, source: "amap" });
    }
  }

  return NextResponse.json({ results: withSources(getLocalRecommendations(city, mustVisit, page)), source: "local" });
}

function buildKeywords(mustVisit?: string | null, preferences = "") {
  const keywords = mustVisit ? [mustVisit] : [];

  if (/(?:\u4eb2\u5b50|\u5b69\u5b50|\u513f\u7ae5)/.test(preferences)) {
    keywords.push("\u4eb2\u5b50\u666f\u70b9", "\u516c\u56ed");
  }
  if (/(?:\u5ba4\u5185|\u5c11\u8d70\u8def|\u96e8)/.test(preferences)) {
    keywords.push("\u535a\u7269\u9986", "\u7f8e\u672f\u9986");
  }
  if (/(?:\u5386\u53f2|\u6587\u5316|\u53e4\u8ff9)/.test(preferences)) {
    keywords.push("\u5386\u53f2\u666f\u70b9", "\u535a\u7269\u9986");
  }
  keywords.push("\u666f\u70b9", "\u535a\u7269\u9986", "\u516c\u56ed");

  return Array.from(new Set(keywords.filter(Boolean))).slice(0, 6);
}

function getLocalRecommendations(city: string, mustVisit?: string | null, page = 1) {
  const required = mustVisit?.trim();
  const cityPlaces = places.filter((place) => place.city === city);
  const matching = required ? cityPlaces.filter((place) => place.name.includes(required)) : [];
  const optional = cityPlaces.filter((place) => !matching.some((item) => item.name === place.name));
  const start = ((page - 1) * 8) % Math.max(optional.length, 1);
  return [...matching, ...optional.slice(start), ...optional.slice(0, start)].slice(0, 16);
}

function withSources(results: Place[]) {
  return Array.from(new Map(results.map((place) => [place.name, {
    ...place,
    sources: buildPlaceSources(place)
  }])).values()).slice(0, 16);
}
