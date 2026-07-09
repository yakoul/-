# 部署检查清单

## 最简单分享方式

把网页部署成公开链接，别人直接打开使用。当前行程结果保存在每个用户自己的浏览器本地，不需要登录系统。

## 上传前检查

- 不要上传 `.env.local`。
- 不要把 API Key 发到聊天、截图或公开仓库。
- `.env.example` 只保留变量名，不填真实值。
- 先本地跑一次：

```bash
npm run typecheck
npm run build
```

## Vercel 设置

项目类型：Next.js

Build Command：

```bash
npm run build
```

环境变量：

```env
QWEATHER_API_KEY=
QWEATHER_API_HOST=
AMAP_WEB_KEY=
NEXT_PUBLIC_AMAP_JS_KEY=
NEXT_PUBLIC_AMAP_SECURITY_JS_CODE=
DEEPSEEK_API_KEY=
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-v4-pro
```

说明：

- `AMAP_WEB_KEY` 是服务端用的高德 Web 服务 Key。
- `NEXT_PUBLIC_AMAP_JS_KEY` 和 `NEXT_PUBLIC_AMAP_SECURITY_JS_CODE` 是浏览器地图用的高德 Web 端 Key 和安全密钥。
- `QWEATHER_API_HOST` 是和风天气控制台里的专属 Host，例如 `xxxx.re.qweatherapi.com`。
- `DEEPSEEK_API_KEY` 只放在部署平台环境变量，不写进代码。

## 发给别人前验收

部署后的网页打开后，检查：

- 能生成行程。
- 地图能显示。
- 推荐只出现景点类地点。
- “换一批”能刷新推荐。
- “加入必去”最多保留 5 个。
- 刷新页面后，上次结果仍能恢复。
- DeepSeek 不可用时，页面仍能给规则建议。

## Edge 扩展

如果要让别人使用预约辅助扩展，把 `edge-extension/booking-assistant` 单独打包给对方，并让对方在 Edge 里打开：

```text
edge://extensions/
```

开启“开发人员模式”，选择“加载解压缩的扩展”，选中 `booking-assistant` 文件夹。
