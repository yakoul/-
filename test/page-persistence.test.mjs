import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const pageScript = source.match(/const pageScript = `\n([\s\S]*)\n`;/)?.[1];

if (!pageScript) {
  throw new Error("pageScript not found");
}

const planResponse = {
  plan: [
    {
      day: "Day 1",
      date: "2026-07-09",
      stops: [
        {
          time: "09:00",
          attraction: {
            name: "上海博物馆",
            weatherFit: "indoor",
            bookingRequired: false,
            coordinates: { lng: 121.475, lat: 31.231 },
            sources: [{ label: "高德 POI", url: "https://www.amap.com/search?query=上海博物馆" }]
          }
        }
      ],
      routeSummary: { distanceMeters: 1200, durationSeconds: 600, source: "amap" }
    }
  ],
  weather: {
    current: { temperatureC: 29, text: "多云" },
    hourly: [{ time: "09:00", text: "多云", temperatureC: 29 }],
    daily: [{ date: "2026-07-09", text: "多云", lowC: 25, highC: 31 }]
  },
  weatherSource: "qweather"
};

const placesResponse = {
  source: "amap",
  results: [
    {
      name: "豫园",
      address: "上海市黄浦区",
      coordinates: { lng: 121.492, lat: 31.227 },
      sources: [{ label: "高德 POI", url: "https://www.amap.com/search?query=豫园" }]
    }
  ]
};

const refreshedPlacesResponse = {
  source: "amap",
  results: [
    {
      name: "FreshPlace",
      address: "Fresh Address",
      coordinates: { lng: 121.5, lat: 31.2 },
      sources: [{ label: "AMap", url: "https://www.amap.com/search?query=FreshPlace" }]
    }
  ]
};

const adviceResponse = {
  advice: {
    source: "rule",
    summary: "室内优先。",
    suggestions: ["上午安排博物馆。"]
  }
};

test("restores the last generated itinerary from browser storage", async () => {
  const store = {};
  const first = createHarness(store);
  runPageScript(first);
  first.fireReady();

  first.fields.city.value = "上海";
  first.fields.startDate.value = "2026-07-09";
  first.fields.endDate.value = "2026-07-10";
  first.fields.preferences.value = "室内";
  first.fields.mustVisit.value = "";

  await first.button.click();
  const saved = JSON.parse(store["trip-planner:last-result:v1"]);
  assert.equal(saved.tripInput.city, "上海");
  assert.equal(saved.plan[0].stops[0].attraction.name, "上海博物馆");

  const second = createHarness(store);
  runPageScript(second);
  second.fireReady();

  assert.equal(second.fields.city.value, "上海");
  assert.match(second.nodes["[data-stop-list]"].innerHTML, /上海博物馆/);
  assert.match(second.nodes["[data-recommend-list]"].innerHTML, /豫园/);
  assert.match(second.nodes["[data-map]"].innerHTML, /\/api\/map\/static/);
});

test("clears the saved itinerary and reloads the page", async () => {
  const store = { "trip-planner:last-result:v1": JSON.stringify({ plan: [{ day: "Day 1" }] }) };
  const harness = createHarness(store);
  runPageScript(harness);
  harness.fireReady();

  await harness.clearButton.click();

  assert.equal(store["trip-planner:last-result:v1"], undefined);
  assert.equal(harness.reloads, 1);
});

test("refreshes recommendations without clearing the manual must-visit", async () => {
  const store = {};
  const harness = createHarness(store);
  runPageScript(harness);
  harness.fireReady();

  harness.fields.city.value = "Test City";
  harness.fields.mustVisit.value = "ManualStop";
  await harness.refreshButton.click();

  assert.equal(harness.fields.mustVisit.value, "ManualStop");
  assert.match(harness.nodes["[data-recommend-list]"].innerHTML, /FreshPlace/);
  assert.match(harness.placeRequests.at(-1), /page=2/);
  assert.equal(JSON.parse(store["trip-planner:last-result:v1"]).tripInput.mustVisit, "ManualStop");
});

test("adds recommended places to must-visit without replacing existing choices", async () => {
  const store = {};
  const harness = createHarness(store);
  runPageScript(harness);
  harness.fireReady();

  harness.fields.city.value = "Test City";
  harness.fields.mustVisit.value = "A，B，C，D";
  await harness.refreshButton.click();
  await harness.placeButtons[0].click();

  assert.equal(harness.fields.mustVisit.value, "A，B，C，D，FreshPlace");
  assert.equal(JSON.parse(store["trip-planner:last-result:v1"]).tripInput.mustVisit, "A，B，C，D，FreshPlace");
});

test("does not add more than five must-visit places", async () => {
  const harness = createHarness({});
  runPageScript(harness);
  harness.fireReady();

  harness.fields.city.value = "Test City";
  harness.fields.mustVisit.value = "A，B，C，D，E";
  await harness.refreshButton.click();
  await harness.placeButtons[0].click();

  assert.equal(harness.fields.mustVisit.value, "A，B，C，D，E");
  assert.match(harness.nodes["[data-error]"].textContent, /最多 5 个/);
});

function runPageScript(harness) {
  vm.runInNewContext(pageScript, {
    AbortController,
    URLSearchParams,
    clearTimeout,
    document: harness.document,
    fetch: harness.fetch,
    localStorage: harness.localStorage,
    setTimeout,
    window: harness.window
  });
}

function createHarness(store) {
  const nodes = {};
  const fields = {};
  for (const name of ["city", "startDate", "endDate", "preferences", "mustVisit"]) {
    fields[name] = element({ value: "" });
  }
  for (const selector of [
    "[data-client-status]",
    "[data-error]",
    "[data-place-source]",
    "[data-weather-source]",
    "[data-advice-status]",
    "[data-hero-title]",
    "[data-hero-subtitle]",
    "[data-day-count]",
    "[data-place-count]",
    "[data-current-temp]",
    "[data-current-weather]",
    "[data-day-tabs]",
    "[data-stop-list]",
    "[data-map]",
    "[data-recommend-note]",
    "[data-recommend-list]",
    "[data-hourly-weather]",
    "[data-daily-weather]",
    "[data-advice-source]",
    "[data-advice-title]",
    "[data-advice-summary]",
    "[data-advice-list]",
    "[data-booking-list]",
    "[data-refresh-recommendations]"
  ]) {
    nodes[selector] = element();
  }
  const button = element();
  nodes["[data-generate-trip]"] = button;
  const clearButton = element();
  nodes["[data-clear-trip]"] = clearButton;
  const refreshButton = nodes["[data-refresh-recommendations]"];

  const readyHandlers = [];
  let placeButtons = [];
  const placeRequests = [];
  let reloads = 0;
  const document = {
    querySelector(selector) {
      const field = selector.match(/^\[data-trip-field="([^"]+)"\]$/)?.[1];
      if (field) return fields[field] || null;
      return nodes[selector] || null;
    },
    querySelectorAll(selector) {
      if (selector === "[data-preset]") return [];
      if (selector === "[data-day-index]") return dataIndexButtons(nodes["[data-day-tabs]"].innerHTML, "data-day-index");
      if (selector === "[data-place-index]") {
        placeButtons = dataIndexButtons(nodes["[data-recommend-list]"].innerHTML, "data-place-index");
        return placeButtons;
      }
      return [];
    }
  };

  return {
    button,
    clearButton,
    document,
    fields,
    fireReady() {
      for (const handler of readyHandlers) handler();
    },
    fetch: async (url) => ({
      ok: true,
      json: async () => {
        if (url.startsWith("/api/plan/generate")) return planResponse;
        if (url.startsWith("/api/places/recommend")) {
          placeRequests.push(url);
          return url.includes("page=2") ? refreshedPlacesResponse : placesResponse;
        }
        if (url.startsWith("/api/llm/advice")) return adviceResponse;
        throw new Error(`unexpected url: ${url}`);
      }
    }),
    localStorage: {
      getItem(key) {
        return store[key] || null;
      },
      removeItem(key) {
        delete store[key];
      },
      setItem(key, value) {
        store[key] = value;
      }
    },
    nodes,
    get placeButtons() {
      return placeButtons;
    },
    placeRequests,
    refreshButton,
    get reloads() {
      return reloads;
    },
    window: {
      addEventListener(type, handler) {
        if (type === "DOMContentLoaded") readyHandlers.push(handler);
      },
      location: {
        reload() {
          reloads += 1;
        }
      }
    }
  };
}

function dataIndexButtons(markup, attribute) {
  return [...markup.matchAll(new RegExp(`${attribute}="(\\d+)"`, "g"))].map((match) =>
    element({ attributes: { [attribute]: match[1] } })
  );
}

function element(options = {}) {
  const listeners = {};
  const classes = new Set();
  return {
    disabled: false,
    hidden: false,
    innerHTML: "",
    listeners,
    textContent: "",
    value: options.value || "",
    classList: {
      add(name) {
        classes.add(name);
      },
      remove(name) {
        classes.delete(name);
      },
      toggle(name, force) {
        if (force) classes.add(name);
        else classes.delete(name);
      }
    },
    addEventListener(type, handler) {
      listeners[type] = handler;
    },
    getAttribute(name) {
      return options.attributes?.[name] || null;
    },
    async click() {
      if (listeners.click) await listeners.click.call(this);
    }
  };
}
