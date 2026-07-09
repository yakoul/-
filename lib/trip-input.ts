import { fetchQWeatherForecast } from "./qweather.ts";
import { days, forecast, type Attraction, type Place, type SourceLink, type WeatherForecast } from "./travel-data.ts";

export function splitNames(value?: string): string[] {
  return Array.from(new Set((value ?? "").split(/[\s,，、]+/).map((item) => item.trim()).filter(Boolean))).slice(0, 5);
}

export function createTripDays(startDate?: string, endDate?: string) {
  if (!startDate || !endDate) {
    return days;
  }

  const start = parseDateParts(startDate);
  const end = parseDateParts(endDate);
  if (!start || !end || compareDateParts(end, start) < 0) {
    return days;
  }

  const result = [];
  const date = new Date(Date.UTC(start.year, start.month - 1, start.day));
  const endTime = Date.UTC(end.year, end.month - 1, end.day);

  while (date.getTime() <= endTime && result.length < 14) {
    const value = formatDateParts(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
    result.push({ day: `Day ${result.length + 1}`, date: value, title: "", note: "" });
    date.setUTCDate(date.getUTCDate() + 1);
  }

  return result;
}

export async function getForecastForCity(city: string): Promise<{ forecast: WeatherForecast; source: "qweather" | "local" }> {
  if (process.env.QWEATHER_API_KEY && process.env.QWEATHER_API_HOST) {
    try {
      const realForecast = await fetchQWeatherForecast({
        city,
        key: process.env.QWEATHER_API_KEY,
        host: process.env.QWEATHER_API_HOST
      });

      if (realForecast) {
        return { forecast: realForecast, source: "qweather" };
      }
    } catch {
      // ponytail: weather outage should not make plan generation fall back to stale UI.
    }
  }

  return { forecast, source: "local" };
}

export function placeToAttraction(place: Place): Attraction {
  return {
    id: place.id,
    city: place.city,
    name: place.name,
    coordinates: place.coordinates,
    bookingRequired: false,
    weatherFit: guessWeatherFit(place.name),
    sources: buildPlaceSources(place)
  };
}

export function buildPlaceSources(place: Place): SourceLink[] {
  const keyword = encodeURIComponent(place.name);
  return [
    place.source,
    { label: "小红书搜索", url: `https://www.xiaohongshu.com/search_result?keyword=${keyword}`, kind: "social-search" },
    { label: "抖音搜索", url: `https://www.douyin.com/search/${keyword}`, kind: "social-search" },
    { label: "大众点评搜索", url: `https://www.dianping.com/search/keyword/2/0_${keyword}`, kind: "social-search" }
  ];
}

function guessWeatherFit(name: string): "indoor" | "outdoor" {
  return /馆|宫|院|展|室内|博物/.test(name) ? "indoor" : "outdoor";
}

function parseDateParts(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }

  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

function compareDateParts(a: NonNullable<ReturnType<typeof parseDateParts>>, b: NonNullable<ReturnType<typeof parseDateParts>>) {
  return formatDateParts(a.year, a.month, a.day).localeCompare(formatDateParts(b.year, b.month, b.day));
}

function formatDateParts(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
