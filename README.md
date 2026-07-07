# 知乎热榜

一个基于 React + TypeScript + Vite 的知乎热榜展示站点，采用知乎科技风格的深色玻璃态 UI，数据来源于知乎开放平台。

## 在线预览

部署地址：https://zhihu-hlist-web-zhihu-h-service-qkwmnbhfrt.cn-hangzhou.fcapp.run

## 技术栈

- **前端框架**：React 19 + TypeScript
- **构建工具**：Vite 8
- **样式方案**：Tailwind CSS 3.4.19 + shadcn/ui
- **后端服务**：Express 4（部署在阿里云函数计算 Custom Runtime）
- **部署平台**：阿里云函数计算 FC
- **CLI 工具**：Serverless Devs (`s`)

## 项目架构

本项目采用前后端同构部署架构：

```
┌─────────────────────────────────────────────────────────────┐
│                        浏览器端                              │
│  React + Vite 构建的 SPA，请求相对路径 /api/zhihu/*         │
└───────────────────────┬─────────────────────────────────────┘
                        │
┌───────────────────────▼─────────────────────────────────────┐
│              阿里云函数计算 FC（Custom Runtime）             │
│  Express 静态文件服务器 + /api/zhihu 反向代理                 │
│  • 托管 dist/ 构建产物                                        │
│  • 将 /api/zhihu/* 转发至 https://developer.zhihu.com/api/v1 │
│  • 在服务端注入 Authorization 与 X-Request-Timestamp          │
└───────────────────────┬─────────────────────────────────────┘
                        │
┌───────────────────────▼─────────────────────────────────────┐
│                    知乎开放平台 API                          │
│              https://developer.zhihu.com/api/v1              │
└─────────────────────────────────────────────────────────────┘
```

### 架构设计要点

1. **Token 不落地前端**：知乎开放平台的 Access Secret 保存在服务端环境变量中，前端代码和前端网络请求中均不出现 Token。
2. **单函数同域部署**：前端静态资源和后端代理接口运行在同一个 FC 函数、同一个域名下，天然避免浏览器跨域限制。
3. **按量付费**：无访问时实例自动销毁，适合热榜这类间歇性访问场景。

## 目录结构

```text
.
├── bootstrap                 # FC Custom Runtime 启动脚本
├── s.yaml                    # Serverless Devs 部署配置
├── server/
│   └── app.cjs               # Express 后端代理服务
├── src/
│   ├── sections/             # 页面区块组件
│   │   ├── Hero.tsx
│   │   ├── Hotlist.tsx
│   │   └── Footer.tsx
│   ├── hooks/
│   │   └── useZhihuHotlist.ts # 知乎热榜数据 Hook
│   ├── types/
│   │   └── zhihu.ts          # API 类型定义
│   ├── components/ui/        # 40+ shadcn/ui 组件
│   ├── App.tsx
│   └── main.tsx
├── dist/                     # Vite 构建产物（部署时生成）
├── vite.config.ts            # Vite 配置（含本地代理）
└── package.json
```

## 跨域解决方案

知乎开放平台 API 未对浏览器端开启 CORS，直接从前端调用会出现跨域错误。本项目通过**后端代理**解决：

### 开发环境

开发时使用 Vite 内置 Dev Server 代理：

```ts
// vite.config.ts
server: {
  proxy: {
    "/api/zhihu": {
      target: "https://developer.zhihu.com",
      changeOrigin: true,
      rewrite: (p) => p.replace(/^\/api\/zhihu/, "/api/v1"),
      configure: (proxy) => {
        proxy.on("proxyReq", (proxyReq) => {
          proxyReq.setHeader("X-Request-Timestamp", Math.floor(Date.now() / 1000).toString())
          proxyReq.setHeader("Authorization", `Bearer ${ACCESS_SECRET}`)
        })
      },
    },
  },
}
```

前端在 `useZhihuHotlist` 中请求 `/api/zhihu/content/hot_list`，Vite 会自动转发到知乎 API。

### 生产环境

部署到阿里云 FC 后，由 Express 后端代理：

```js
// server/app.cjs
app.use(async (req, res, next) => {
  if (!req.path.startsWith("/api/zhihu")) return next()
  const targetUrl = req.originalUrl.replace(/^\/api\/zhihu/, "/api/v1")
  const target = new URL(targetUrl, "https://developer.zhihu.com")
  // 使用 Node.js https 模块转发请求，并注入鉴权头
  const response = await proxyRequest(target.toString())
  res.send(response.body)
})
```

浏览器始终请求同域 `/api/zhihu/*`，因此不会产生跨域问题；后端与知乎服务器之间是服务端通信，不受浏览器 CORS 限制。

## 环境变量

| 变量名 | 说明 | 使用场景 |
|--------|------|---------|
| `VITE_ZHIHU_ACCESS_SECRET` | 知乎开放平台 Access Secret | 本地 `pnpm dev` 时代理使用 |
| `ZHIHU_ACCESS_SECRET` | 知乎开放平台 Access Secret | 生产环境 FC 函数环境变量 |

`.env.local` 中已配置 `VITE_ZHIHU_ACCESS_SECRET`，用于本地开发；生产部署时通过 `s.yaml` 读取本地环境变量 `ZHIHU_ACCESS_SECRET` 注入 FC。

## 本地开发

```bash
pnpm install
pnpm dev
```

访问 http://localhost:5173/

## 生产构建

```bash
pnpm build
```

产物输出到 `dist/` 目录。

## 部署到阿里云 FC

### 前置条件

1. 已安装 Serverless Devs CLI：
   ```bash
   pnpm add -D @serverless-devs/s
   ```
2. 已配置阿里云 AccessKey：
   ```bash
   pnpm exec s config add
   ```

### 部署命令

```bash
export ZHIHU_ACCESS_SECRET=your_access_secret
pnpm exec s deploy -y
```

`s.yaml` 中的 `pre-deploy` 会自动执行 `pnpm install && pnpm build`，然后上传包含 `dist/` 和 `server/app.cjs` 的完整代码包。

### 部署后验证

```bash
curl https://<your-domain>/api/zhihu/content/hot_list?Limit=2
```

## 注意事项

- **测试域名回收**：`.fc.devsapp.net` 域名仅供学习测试，30 天后可能被回收，生产环境请绑定自定义域名。
- **Node.js 版本**：FC Custom Runtime 默认 Node.js 版本较低，后端使用 `express@4` 和原生 `https` 模块，避免使用 `fetch` 或 `node:` 前缀。
- **代码包体积**：当前 `s.yaml` 的 `codeUri: ./` 会打包整个项目，如需瘦身可改为只上传 `dist/` + `server/` + `package.json` + `bootstrap`。

## 参考文档

- [知乎开放平台 - 知乎热榜 API](https://developer.zhihu.com/api/v1/content/hotlist)
- [阿里云函数计算 - Web 函数快速开始](https://help.aliyun.com/zh/functioncompute/fc/web-function-quick-start)
- [Serverless Devs 文档](https://www.serverless-devs.com/)
