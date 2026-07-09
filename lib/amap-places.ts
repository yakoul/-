import type { Place } from "./travel-data";

type AmapPoi = {
  id?: string;
  name?: string;
  address?: string | unknown[];
  location?: string;
  cityname?: string;
  type?: string;
  typecode?: string;
};

type AmapPlaceTextResponse = {
  status?: string;
  pois?: AmapPoi[];
};

export async function searchAmapPlaces(input: { city?: string; keyword: string; key: string; offset?: number; page?: number }): Promise<Place[]> {
  const url = new URL("https://restapi.amap.com/v3/place/text");
  url.searchParams.set("key", input.key);
  url.searchParams.set("keywords", input.keyword);
  url.searchParams.set("citylimit", "true");
  url.searchParams.set("offset", String(input.offset ?? 10));
  url.searchParams.set("page", String(input.page ?? 1));
  url.searchParams.set("output", "JSON");

  if (input.city) {
    url.searchParams.set("city", input.city);
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("AMAP_PLACE_SEARCH_FAILED");
  }

  return mapAmapPlaceTextResponse(await response.json(), input.city);
}

export function mapAmapPlaceTextResponse(payload: AmapPlaceTextResponse, fallbackCity = ""): Place[] {
  if (payload.status !== "1") {
    return [];
  }

  return (payload.pois ?? []).flatMap((poi) => {
    const [lngText, latText] = (poi.location ?? "").split(",");
    const lng = Number(lngText);
    const lat = Number(latText);

    if (!poi.id || !poi.name || !Number.isFinite(lat) || !Number.isFinite(lng) || !isAttractionPoi(poi)) {
      return [];
    }

    return [{
      id: poi.id,
      city: poi.cityname ?? fallbackCity,
      name: poi.name,
      address: typeof poi.address === "string" ? poi.address : undefined,
      coordinates: { lat, lng },
      source: {
        label: "高德 POI",
        url: `https://www.amap.com/search?query=${encodeURIComponent(poi.name)}`,
        kind: "map"
      }
    }];
  });
}

function isAttractionPoi(poi: AmapPoi) {
  const text = `${poi.type ?? ""} ${poi.name ?? ""}`;
  if (/(?:地铁|公交|火车站|机场|派出所|公安|政府|停车|住宅|小区|公司|银行|医院|学校)/.test(text)) {
    return false;
  }
  if (!poi.type && !poi.typecode) {
    return true;
  }

  return /(?:风景名胜|公园广场|公园|博物馆|展览馆|美术馆|纪念馆|文化|寺庙|教堂|历史建筑|剧院|游乐园|动物园|植物园)/.test(text);
}
