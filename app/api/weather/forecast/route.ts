import { NextResponse } from "next/server";
import { forecast } from "../../../../lib/travel-data";
import { getForecastForCity } from "../../../../lib/trip-input";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city")?.trim();
  const requestedCity = city || forecast.city;

  try {
    const weather = await getForecastForCity(requestedCity);
    return NextResponse.json({ forecast: weather.forecast, source: weather.source });
  } catch {
    // Keep the planner usable if the external weather provider is unavailable.
  }

  if (city && city !== forecast.city) {
    return NextResponse.json({ forecast: null, source: "local" });
  }

  return NextResponse.json({ forecast, source: "local" });
}
