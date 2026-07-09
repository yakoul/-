# 核心数据接口设计

目标：先定页面和后续 API 适配层共用的数据形状。第一版只覆盖天气、地点、景点来源，不设计数据库、不接真实服务。

## 三种接口方案

### 方案 A：按 Provider 拆开

```ts
type WeatherProvider = {
  getForecast(input: ForecastRequest): Promise<WeatherForecast>;
};

type PlaceProvider = {
  search(input: PlaceSearchRequest): Promise<Place[]>;
  route(input: RouteRequest): Promise<RouteSummary>;
};

type AttractionProvider = {
  search(input: AttractionSearchRequest): Promise<Attraction[]>;
};
```

优点：天气、地图、景点边界清楚，后面替换 QWeather/高德/手动来源时不互相牵连。

缺点：调用方要组合多个结果。

### 方案 B：一个 TravelDataProvider

```ts
type TravelDataProvider = {
  prepareTripContext(input: TripContextRequest): Promise<TripContext>;
};
```

优点：页面和规划器调用最简单。

缺点：太早把天气、地图、景点耦合在一起，第一版容易变成大杂烩。

### 方案 C：只暴露 API 返回模型

```ts
type TripDashboardData = {
  forecast: WeatherForecast;
  attractions: Attraction[];
  routes: RouteSummary[];
};
```

优点：最快服务当前页面。

缺点：没有适配层边界，接真实 API 时容易把外部字段泄漏进页面。

## 选择

采用方案 A：按 Provider 拆开。第一版只保留 3 个 Provider，暂不抽象通用 `DataProvider`、缓存层、重试策略、分页协议。

## 最小类型

```ts
type Coordinates = {
  lat: number;
  lng: number;
};

type SourceLink = {
  label: string;
  url: string;
  kind: "official" | "map" | "social-search" | "user";
};

type ForecastRequest = {
  city: string;
  startDate: string;
  endDate: string;
};

type WeatherForecast = {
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

type PlaceSearchRequest = {
  city: string;
  keyword: string;
};

type Place = {
  id: string;
  name: string;
  address?: string;
  coordinates: Coordinates;
  source: SourceLink;
};

type RouteRequest = {
  origin: Coordinates;
  destination: Coordinates;
  mode: "walk" | "drive" | "transit";
};

type RouteSummary = {
  distanceMeters: number;
  durationMinutes: number;
  mode: RouteRequest["mode"];
};

type AttractionSearchRequest = {
  city: string;
  keyword?: string;
};

type Attraction = {
  id: string;
  name: string;
  coordinates?: Coordinates;
  bookingRequired: boolean;
  sources: SourceLink[];
};
```

## 第一版规则

- 每个 `Attraction` 必须至少有 1 个 `SourceLink`。
- 官方入口没有时，允许用高德 POI 或社媒搜索跳转兜底。
- 社媒/点评只存搜索跳转链接，不抓取受限内容。
- 外部 API 原始响应留在 Provider 内部，页面和规划器只认上面的类型。

跳过：分页、缓存、错误码体系、国际化、多供应商权重。等真实接入 QWeather 和高德时再补。
