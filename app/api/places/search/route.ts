import { NextResponse } from "next/server";
import { searchAmapPlaces } from "../../../../lib/amap-places";
import { buildPlaceSources } from "../../../../lib/trip-input";
import { places, type Place } from "../../../../lib/travel-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city")?.trim();
  const keyword = searchParams.get("keyword")?.trim();
  const key = process.env.AMAP_WEB_KEY;

  if (key && keyword) {
    try {
      const amapResults = await searchAmapPlaces({ city, keyword, key });
      if (amapResults.length > 0) {
        return NextResponse.json({ results: withSources(amapResults), source: "amap" });
      }
    } catch {
      // ponytail: local fallback keeps planning usable when Amap is unavailable.
    }
  }

  const results = places.filter((place) => {
    const matchesCity = !city || place.city === city;
    const matchesKeyword = !keyword || place.name.includes(keyword);
    return matchesCity && matchesKeyword;
  });

  return NextResponse.json({ results: withSources(results), source: "local" });
}

function withSources(results: Place[]) {
  return results.map((place) => ({
    ...place,
    sources: buildPlaceSources(place)
  }));
}
