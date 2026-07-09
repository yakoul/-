# API 使用说明

当前接口保持稳定的前端返回结构：真实服务可用时优先使用真实服务，不可用时回退到本地演示数据，让行程页始终可打开。

## 景点搜索

```http
GET /api/attractions/search?city=北京&keyword=故宫
```

返回：

```ts
{
  results: Attraction[];
  source: "amap" | "local";
}
```

规则：
- 设置 `AMAP_WEB_KEY` 且传入 `keyword` 时优先请求高德 POI，并转成可规划景点。
- 高德景点会附带高德、小红书、抖音、大众点评搜索来源。
- `city` 可选，回退本地数据时只返回同城市景点。
- `keyword` 可选，传入时按景点名包含匹配。
- 每个景点至少包含一个 `sources` 链接。

## 天气预报

```http
GET /api/weather/forecast?city=北京&startDate=2026-08-12&endDate=2026-08-14
```

返回：

```ts
{
  forecast: WeatherForecast | null;
  source: "qweather" | "local";
}
```

规则：
- 同时设置 `QWEATHER_API_KEY` 和 `QWEATHER_API_HOST` 后优先请求和风天气。
- `QWEATHER_API_HOST` 使用和风控制台提供的专属 API Host，例如 `abcxyz.re.qweatherapi.com`。
- 未配置 key/host、请求失败或和风无结果时，自动回退到本地演示天气。
- `startDate` 和 `endDate` 暂不参与过滤，后续接多日规划窗口时再启用。

## 地点搜索

```http
GET /api/places/search?city=北京&keyword=故宫
```

返回：

```ts
{
  results: Place[];
  source: "amap" | "local";
}
```

规则：
- 设置 `AMAP_WEB_KEY` 后优先请求高德 POI 关键字搜索。
- 高德不可用、未配置 key 或无结果时，自动回退到本地演示地点。
- 每个地点包含坐标和一个地图来源链接。

## 高德 JS 地图

页面地图区域会优先加载高德 JS API：

```env
NEXT_PUBLIC_AMAP_JS_KEY=
NEXT_PUBLIC_AMAP_SECURITY_JS_CODE=
```

规则：
- `AMAP_WEB_KEY` 用于服务端 POI、路线和距离。
- `NEXT_PUBLIC_AMAP_JS_KEY` 与 `NEXT_PUBLIC_AMAP_SECURITY_JS_CODE` 用于浏览器里的可拖拽地图。
- 未配置 JS 地图或 SDK 加载失败时，页面保留坐标点位兜底地图。

## 生成行程

```http
GET /api/plan/generate?city=北京&startDate=2026-08-12&endDate=2026-08-14&mustVisit=故宫
```

返回：

```ts
{
  plan: PlannedDay[];
  weather: WeatherForecast;
  weatherSource: "qweather" | "local";
}
```

规则：
- 根据 `startDate` 和 `endDate` 生成多日行程，最多 14 天。
- 有和风配置时使用真实天气，否则回退本地天气。
- 有高德配置且传入 `mustVisit` 时，把真实 POI 加入规划候选。
- 每天相邻景点会生成 `routeSummary`，优先用高德驾车路线，失败时用坐标估算兜底。
- 晴天优先户外景点，雨天优先室内景点。
- 同一景点不会重复分配到多个日期。
- 每个计划景点保留原始来源链接。

## 预约任务

```http
GET /api/booking/tasks
```

返回：

```ts
{
  results: BookingTask[];
}
```

规则：
- 当前返回本地演示任务。
- Edge 扩展只做辅助填写和提醒。
- 登录、验证码、实名、人脸、支付、风控都必须暂停并交给用户。

## 智能建议

```http
GET /api/llm/advice?city=北京&startDate=2026-08-12&endDate=2026-08-14&mustVisit=故宫
```

返回：

```ts
{
  advice: LLMAdvice;
}
```

规则：
- 配置 `DEEPSEEK_API_KEY` 后优先请求 DeepSeek。
- DeepSeek 使用和计划接口一致的城市、日期、天气和预约任务上下文。
- 大模型失败时继续返回 `source: "rules"` 的可用建议。
