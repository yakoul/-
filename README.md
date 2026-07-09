# 智能旅行行程规划

一个可部署的旅行行程规划网页：输入城市、日期、偏好和最多 5 个必去地点，生成多日行程、真实地图、天气、景点推荐和智能建议。

## 本地运行

```bash
npm install
npm run dev
```

打开 `http://127.0.0.1:3000/`。

## 需要配置的服务

复制 `.env.example` 为 `.env.local`，填入自己的密钥：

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

不要提交 `.env.local`。它只应该留在本机或部署平台的环境变量里。

## 部署

推荐用 Vercel 部署 Next.js：

1. 上传代码到 GitHub。
2. 在 Vercel 导入这个仓库。
3. 在 Vercel 的 Environment Variables 里填 `.env.example` 里的变量。
4. Build Command 使用 `npm run build`。
5. 部署完成后，把 Vercel 给你的网址发给别人。

更多细节见 [docs/deploy.md](docs/deploy.md)。

## Edge 扩展

网页可直接分享链接使用。预约辅助扩展在 `edge-extension/booking-assistant`，需要使用者手动在 Edge 的扩展页面加载，不会绕过登录、实名、验证码、支付或风控。
