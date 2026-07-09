import assert from "node:assert/strict";
import test from "node:test";
import { mapAmapPlaceTextResponse } from "../lib/amap-places.ts";

test("maps Amap POI search response into Place records", () => {
  const places = mapAmapPlaceTextResponse({
    status: "1",
    pois: [{
      id: "B000A8UIN8",
      name: "故宫博物院",
      address: "景山前街4号",
      location: "116.397200,39.916300",
      cityname: "北京市"
    }]
  }, "北京");

  assert.deepEqual(places[0], {
    id: "B000A8UIN8",
    city: "北京市",
    name: "故宫博物院",
    address: "景山前街4号",
    coordinates: { lat: 39.9163, lng: 116.3972 },
    source: {
      label: "高德 POI",
      url: "https://www.amap.com/search?query=%E6%95%85%E5%AE%AB%E5%8D%9A%E7%89%A9%E9%99%A2",
      kind: "map"
    }
  });
});

test("filters non-attraction Amap POIs", () => {
  const places = mapAmapPlaceTextResponse({
    status: "1",
    pois: [
      {
        id: "police",
        name: "Test Police Station",
        type: "政府机构及社会团体;公检法机构;公安警察",
        location: "116.390000,39.900000",
        cityname: "Test City"
      },
      {
        id: "subway",
        name: "Test Subway Station",
        type: "交通设施服务;地铁站;地铁站",
        location: "116.391000,39.901000",
        cityname: "Test City"
      },
      {
        id: "park",
        name: "Test Park",
        type: "风景名胜;公园广场;公园",
        location: "116.392000,39.902000",
        cityname: "Test City"
      }
    ]
  }, "Test City");

  assert.deepEqual(places.map((place) => place.id), ["park"]);
});
