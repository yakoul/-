import assert from "node:assert/strict";
import test from "node:test";
import { fetchQWeatherForecast, mapQWeatherForecast } from "../lib/qweather.ts";

test("maps QWeather forecast responses into WeatherForecast records", () => {
  const forecast = mapQWeatherForecast({
    city: "北京",
    now: {
      code: "200",
      now: {
        obsTime: "2026-08-12T08:00+08:00",
        temp: "27",
        text: "晴"
      }
    },
    hourly: {
      code: "200",
      hourly: [{
        fxTime: "2026-08-12T09:00+08:00",
        temp: "29",
        text: "多云",
        pop: "10"
      }]
    },
    daily: {
      code: "200",
      daily: [{
        fxDate: "2026-08-12",
        tempMax: "33",
        tempMin: "24",
        textDay: "晴"
      }, {
        fxDate: "2026-08-13",
        tempMax: "28",
        tempMin: "22",
        textDay: "雷阵雨"
      }]
    }
  });

  assert.equal(forecast?.city, "北京");
  assert.equal(forecast?.current.text, "晴");
  assert.equal(forecast?.current.temperatureC, 27);
  assert.deepEqual(forecast?.hourly[0], {
    time: "09:00",
    text: "多云",
    temperatureC: 29,
    precipitationChance: 10
  });
  assert.equal(forecast?.daily[0].outdoorScore, 82);
  assert.equal(forecast?.daily[1].outdoorScore, 35);
});

test("returns null when QWeather is unreachable", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new Error("network down");
  };

  try {
    const forecast = await fetchQWeatherForecast({
      city: "北京",
      key: "test-key",
      host: "example.com"
    });
    assert.equal(forecast, null);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
