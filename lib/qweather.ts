import type { WeatherForecast } from "./travel-data";

type QWeatherLocationResponse = {
  code?: string;
  location?: Array<{
    id?: string;
    name?: string;
  }>;
};

type QWeatherNowResponse = {
  code?: string;
  now?: {
    obsTime?: string;
    temp?: string;
    text?: string;
  };
};

type QWeatherHourlyResponse = {
  code?: string;
  hourly?: Array<{
    fxTime?: string;
    temp?: string;
    text?: string;
    pop?: string;
  }>;
};

type QWeatherDailyResponse = {
  code?: string;
  daily?: Array<{
    fxDate?: string;
    tempMax?: string;
    tempMin?: string;
    textDay?: string;
    textNight?: string;
  }>;
};

type QWeatherPayloads = {
  city: string;
  now: QWeatherNowResponse;
  hourly: QWeatherHourlyResponse;
  daily: QWeatherDailyResponse;
};

export async function fetchQWeatherForecast(input: {
  city: string;
  key: string;
  host?: string;
}): Promise<WeatherForecast | null> {
  const city = input.city.trim();
  if (!city) {
    return null;
  }

  const host = input.host ? cleanHost(input.host) : undefined;
  if (!host) {
    return null;
  }

  try {
    const lookup = await qweatherGet<QWeatherLocationResponse>({
      host,
      path: "/geo/v2/city/lookup",
      key: input.key,
      params: { location: city, number: "1" }
    });

    const location = lookup.location?.[0];
    if (lookup.code !== "200" || !location?.id) {
      return null;
    }

    const [now, hourly, daily] = await Promise.all([
      qweatherGet<QWeatherNowResponse>({
        host,
        path: "/v7/weather/now",
        key: input.key,
        params: { location: location.id }
      }),
      qweatherGet<QWeatherHourlyResponse>({
        host,
        path: "/v7/weather/24h",
        key: input.key,
        params: { location: location.id }
      }),
      qweatherGet<QWeatherDailyResponse>({
        host,
        path: "/v7/weather/7d",
        key: input.key,
        params: { location: location.id }
      })
    ]);

    if (now.code !== "200" || hourly.code !== "200" || daily.code !== "200") {
      return null;
    }

    return mapQWeatherForecast({
      city: location.name ?? city,
      now,
      hourly,
      daily
    });
  } catch {
    // ponytail: provider failure is a null forecast; callers decide fallback.
    return null;
  }
}

export function mapQWeatherForecast(payload: QWeatherPayloads): WeatherForecast | null {
  if (!payload.now.now) {
    return null;
  }

  return {
    city: payload.city,
    current: {
      text: payload.now.now.text ?? "",
      temperatureC: toNumber(payload.now.now.temp),
      updatedAt: payload.now.now.obsTime ?? new Date().toISOString()
    },
    hourly: (payload.hourly.hourly ?? []).map((item) => ({
      time: formatHour(item.fxTime),
      text: item.text ?? "",
      temperatureC: toNumber(item.temp),
      precipitationChance: toNumber(item.pop)
    })),
    daily: (payload.daily.daily ?? []).map((item) => {
      const text = item.textDay ?? item.textNight ?? "";

      return {
        date: item.fxDate ?? "",
        text,
        highC: toNumber(item.tempMax),
        lowC: toNumber(item.tempMin),
        outdoorScore: scoreOutdoorWeather(text)
      };
    })
  };
}

async function qweatherGet<T>(input: {
  host: string;
  path: string;
  key: string;
  params: Record<string, string>;
}): Promise<T> {
  try {
    const payload = await requestQWeather<T>(input, false);
    if (!isSuccessfulQWeatherPayload(payload)) {
      return requestQWeather<T>(input, true);
    }

    return payload;
  } catch {
    return requestQWeather<T>(input, true);
  }
}

async function requestQWeather<T>(input: {
  host: string;
  path: string;
  key: string;
  params: Record<string, string>;
}, useQueryKey: boolean): Promise<T> {
  const url = new URL(`https://${input.host}${input.path}`);
  Object.entries(input.params).forEach(([key, value]) => url.searchParams.set(key, value));

  if (useQueryKey) {
    url.searchParams.set("key", input.key);
  }

  const response = await fetch(url, {
    headers: useQueryKey ? undefined : { "X-QW-Api-Key": input.key }
  });

  if (!response.ok) {
    throw new Error("QWEATHER_REQUEST_FAILED");
  }

  return response.json() as Promise<T>;
}

function cleanHost(value: string): string {
  return value.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

function formatHour(value?: string): string {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Shanghai"
  });
}

function toNumber(value?: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function isSuccessfulQWeatherPayload(payload: unknown): boolean {
  return typeof payload === "object"
    && payload !== null
    && "code" in payload
    && (payload as { code?: unknown }).code === "200";
}

function scoreOutdoorWeather(text: string): number {
  if (/[暴雷雨雪冰雹]/.test(text)) {
    return 35;
  }

  if (/[阴云雾霾]/.test(text)) {
    return 62;
  }

  return 82;
}
