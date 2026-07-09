import { attractions } from "./travel-data.ts";

export function getLocalAttractionFallback(city: string) {
  return attractions.filter((attraction) => attraction.city === city);
}
