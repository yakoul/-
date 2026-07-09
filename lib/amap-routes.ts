import type { Coordinates } from "./travel-data";

type AmapDirectionResponse = {
  status?: string;
  route?: {
    paths?: Array<{
      distance?: string;
      duration?: string;
    }>;
  };
};

export type RouteLeg = {
  from: string;
  to: string;
  distanceMeters: number;
  durationSeconds: number;
};

export type RouteSummary = {
  distanceMeters: number;
  durationSeconds: number;
  legs: RouteLeg[];
  source: "amap" | "local";
};

export async function getAmapRouteLeg(input: {
  key: string;
  from: { name: string; coordinates?: Coordinates };
  to: { name: string; coordinates?: Coordinates };
}): Promise<RouteLeg | null> {
  if (!input.from.coordinates || !input.to.coordinates) {
    return null;
  }

  const url = new URL("https://restapi.amap.com/v3/direction/driving");
  url.searchParams.set("key", input.key);
  url.searchParams.set("origin", formatCoordinates(input.from.coordinates));
  url.searchParams.set("destination", formatCoordinates(input.to.coordinates));
  url.searchParams.set("extensions", "base");

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("AMAP_ROUTE_FAILED");
  }

  return mapAmapRouteLeg(await response.json(), input.from.name, input.to.name);
}

export function mapAmapRouteLeg(payload: AmapDirectionResponse, from: string, to: string): RouteLeg | null {
  if (payload.status !== "1") {
    return null;
  }

  const path = payload.route?.paths?.[0];
  const distanceMeters = Number(path?.distance);
  const durationSeconds = Number(path?.duration);

  if (!Number.isFinite(distanceMeters) || !Number.isFinite(durationSeconds)) {
    return null;
  }

  return { from, to, distanceMeters, durationSeconds };
}

export function summarizeRouteLegs(legs: RouteLeg[], source: RouteSummary["source"]): RouteSummary {
  return {
    distanceMeters: legs.reduce((total, leg) => total + leg.distanceMeters, 0),
    durationSeconds: legs.reduce((total, leg) => total + leg.durationSeconds, 0),
    legs,
    source
  };
}

export function estimateRouteLeg(input: {
  from: { name: string; coordinates?: Coordinates };
  to: { name: string; coordinates?: Coordinates };
}): RouteLeg | null {
  if (!input.from.coordinates || !input.to.coordinates) {
    return null;
  }

  const distanceMeters = Math.round(haversineMeters(input.from.coordinates, input.to.coordinates) * 1.25);
  return {
    from: input.from.name,
    to: input.to.name,
    distanceMeters,
    durationSeconds: Math.round(distanceMeters / 8.33)
  };
}

function formatCoordinates(coordinates: Coordinates) {
  return `${coordinates.lng},${coordinates.lat}`;
}

function haversineMeters(a: Coordinates, b: Coordinates) {
  const radiusMeters = 6371000;
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * radiusMeters * Math.asin(Math.sqrt(h));
}

function toRadians(value: number) {
  return value * Math.PI / 180;
}
