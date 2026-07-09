import { NextResponse } from "next/server";
import { searchAmapPlaces } from "../../../../lib/amap-places";
import { placeToAttraction } from "../../../../lib/trip-input";
import { attractions } from "../../../../lib/travel-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city")?.trim();
  const keyword = searchParams.get("keyword")?.trim();
  const key = process.env.AMAP_WEB_KEY;

  if (key && keyword) {
    try {
      const places = await searchAmapPlaces({ city, keyword, key });
      if (places.length > 0) {
        return NextResponse.json({ results: places.map(placeToAttraction), source: "amap" });
      }
    } catch {
      // ponytail: local fallback keeps attraction search usable when Amap is unavailable.
    }
  }

  const results = attractions.filter((attraction) => {
    const matchesCity = !city || attraction.city === city;
    const matchesKeyword = !keyword || attraction.name.includes(keyword);
    return matchesCity && matchesKeyword;
  });

  return NextResponse.json({ results, source: "local" });
}
