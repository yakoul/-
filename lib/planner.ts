import type { RouteSummary } from "./amap-routes";
import type { Attraction, WeatherForecast } from "./travel-data";

type PlanDayInput = {
  day: string;
  date: string;
};

type GeneratePlanInput = {
  days: PlanDayInput[];
  attractions: Attraction[];
  forecast: WeatherForecast;
  mustVisitNames?: string[];
};

export type PlannedDay = {
  day: string;
  date: string;
  weather: string;
  routeSummary?: RouteSummary;
  stops: Array<{
    time: string;
    attraction: Attraction;
  }>;
};

const times = ["08:30", "10:30", "15:30"];

export function generatePlan(input: GeneratePlanInput): PlannedDay[] {
  const remaining = [...input.attractions];
  const mustVisitNames = input.mustVisitNames ?? [];

  return input.days.map((day) => {
    const weather = input.forecast.daily.find((daily) => daily.date === day.date);
    const rainy = (weather?.outdoorScore ?? 100) < 50;
    const sorted = remaining.sort((a, b) => score(b, rainy, mustVisitNames) - score(a, rainy, mustVisitNames));
    const selected = sorted.splice(0, 3);

    return {
      day: day.day,
      date: day.date,
      weather: weather?.text ?? input.forecast.current.text,
      stops: selected.map((attraction, index) => ({ time: times[index] ?? "自由安排", attraction }))
    };
  });
}

function score(attraction: Attraction, rainy: boolean, mustVisitNames: string[]) {
  const weatherScore = rainy === (attraction.weatherFit === "indoor") ? 2 : 1;
  const mustVisitScore = mustVisitNames.some((name) => attraction.name.includes(name)) ? 10 : 0;
  return weatherScore + mustVisitScore;
}
