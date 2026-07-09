export type SourceLink = {
  label: string;
  url: string;
  kind: "official" | "map" | "social-search" | "user";
};

export type Coordinates = {
  lat: number;
  lng: number;
};

export type WeatherForecast = {
  city: string;
  current: {
    text: string;
    temperatureC: number;
    updatedAt: string;
  };
  hourly: Array<{
    time: string;
    text: string;
    temperatureC: number;
    precipitationChance: number;
  }>;
  daily: Array<{
    date: string;
    text: string;
    highC: number;
    lowC: number;
    outdoorScore: number;
  }>;
};

export type Attraction = {
  id: string;
  city: string;
  name: string;
  coordinates?: Coordinates;
  bookingRequired: boolean;
  weatherFit: "indoor" | "outdoor";
  sources: SourceLink[];
};

export type Place = {
  id: string;
  city: string;
  name: string;
  address?: string;
  coordinates: Coordinates;
  source: SourceLink;
};

export const days = [
  { day: "Day 1", date: "2026-08-12", title: "天安门 - 故宫 - 景山", note: "晴转多云，户外优先" },
  { day: "Day 2", date: "2026-08-13", title: "八达岭长城 - 国家博物馆", note: "午后有雨，室内兜底" },
  { day: "Day 3", date: "2026-08-14", title: "国博 - 前门 - 大栅栏", note: "室内和步行街混排" }
];

export const forecast: WeatherForecast = {
  city: "北京",
  current: {
    text: "晴",
    temperatureC: 27,
    updatedAt: "2026-08-12T08:00:00+08:00"
  },
  hourly: [
    { time: "08:00", text: "晴", temperatureC: 27, precipitationChance: 5 },
    { time: "10:00", text: "晴", temperatureC: 30, precipitationChance: 5 },
    { time: "12:00", text: "热", temperatureC: 33, precipitationChance: 10 },
    { time: "14:00", text: "云", temperatureC: 31, precipitationChance: 25 },
    { time: "16:00", text: "雨", temperatureC: 26, precipitationChance: 70 },
    { time: "18:00", text: "阴", temperatureC: 25, precipitationChance: 45 }
  ],
  daily: [
    { date: "2026-08-12", text: "晴转多云", highC: 33, lowC: 24, outdoorScore: 82 },
    { date: "2026-08-13", text: "雨", highC: 28, lowC: 22, outdoorScore: 34 },
    { date: "2026-08-14", text: "阴", highC: 30, lowC: 23, outdoorScore: 61 }
  ]
};

export const attractions: Attraction[] = [
  {
    id: "tiananmen-square",
    city: "北京",
    name: "天安门广场",
    coordinates: { lat: 39.9042, lng: 116.3975 },
    bookingRequired: true,
    weatherFit: "outdoor",
    sources: [
      { label: "预约入口", url: "https://yuyue.tamgw.beijing.gov.cn/", kind: "official" },
      { label: "高德搜索", url: "https://www.amap.com/search?query=%E5%A4%A9%E5%AE%89%E9%97%A8%E5%B9%BF%E5%9C%BA", kind: "map" }
    ]
  },
  {
    id: "palace-museum",
    city: "北京",
    name: "故宫博物院",
    coordinates: { lat: 39.9163, lng: 116.3972 },
    bookingRequired: true,
    weatherFit: "indoor",
    sources: [
      { label: "官方预约入口", url: "https://www.dpm.org.cn/", kind: "official" },
      { label: "高德 POI", url: "https://www.amap.com/search?query=%E6%95%85%E5%AE%AB%E5%8D%9A%E7%89%A9%E9%99%A2", kind: "map" },
      { label: "小红书搜索", url: "https://www.xiaohongshu.com/search_result?keyword=%E6%95%85%E5%AE%AB%E5%8D%9A%E7%89%A9%E9%99%A2", kind: "social-search" }
    ]
  },
  {
    id: "jingshan-park",
    city: "北京",
    name: "景山公园",
    coordinates: { lat: 39.9251, lng: 116.3965 },
    bookingRequired: false,
    weatherFit: "outdoor",
    sources: [
      { label: "高德 POI", url: "https://www.amap.com/search?query=%E6%99%AF%E5%B1%B1%E5%85%AC%E5%9B%AD", kind: "map" }
    ]
  },
  {
    id: "badaling",
    city: "北京",
    name: "八达岭长城",
    coordinates: { lat: 40.3596, lng: 116.0203 },
    bookingRequired: true,
    weatherFit: "outdoor",
    sources: [
      { label: "官方票务", url: "https://www.badaling.cn/", kind: "official" },
      { label: "大众点评搜索", url: "https://www.dianping.com/search/keyword/2/0_%E5%85%AB%E8%BE%BE%E5%B2%AD%E9%95%BF%E5%9F%8E", kind: "social-search" }
    ]
  },
  {
    id: "national-museum",
    city: "北京",
    name: "国家博物馆",
    coordinates: { lat: 39.9037, lng: 116.4015 },
    bookingRequired: true,
    weatherFit: "indoor",
    sources: [
      { label: "预约入口", url: "https://www.chnmuseum.cn/", kind: "official" },
      { label: "高德 POI", url: "https://www.amap.com/search?query=%E5%9B%BD%E5%AE%B6%E5%8D%9A%E7%89%A9%E9%A6%86", kind: "map" }
    ]
  }
];

export const places: Place[] = [
  {
    id: "tiananmen-square",
    city: "北京",
    name: "天安门广场",
    address: "北京市东城区东长安街",
    coordinates: { lat: 39.9042, lng: 116.3975 },
    source: { label: "高德搜索", url: "https://www.amap.com/search?query=%E5%A4%A9%E5%AE%89%E9%97%A8%E5%B9%BF%E5%9C%BA", kind: "map" }
  },
  {
    id: "palace-museum",
    city: "北京",
    name: "故宫博物院",
    address: "北京市东城区景山前街4号",
    coordinates: { lat: 39.9163, lng: 116.3972 },
    source: { label: "高德 POI", url: "https://www.amap.com/search?query=%E6%95%85%E5%AE%AB%E5%8D%9A%E7%89%A9%E9%99%A2", kind: "map" }
  },
  {
    id: "jingshan-park",
    city: "北京",
    name: "景山公园",
    address: "北京市西城区景山西街44号",
    coordinates: { lat: 39.9251, lng: 116.3965 },
    source: { label: "高德 POI", url: "https://www.amap.com/search?query=%E6%99%AF%E5%B1%B1%E5%85%AC%E5%9B%AD", kind: "map" }
  },
  {
    id: "badaling",
    city: "北京",
    name: "八达岭长城",
    address: "北京市延庆区G6京藏高速58号出口",
    coordinates: { lat: 40.3596, lng: 116.0203 },
    source: { label: "高德搜索", url: "https://www.amap.com/search?query=%E5%85%AB%E8%BE%BE%E5%B2%AD%E9%95%BF%E5%9F%8E", kind: "map" }
  }
];
