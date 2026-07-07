import path from "path"
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "")
  const accessSecret = env.VITE_ZHIHU_ACCESS_SECRET

  return {
    plugins: [react()],
    build: {
      cssMinify: "esbuild",
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      proxy: {
        "/api/zhihu": {
          target: "https://developer.zhihu.com",
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api\/zhihu/, "/api/v1"),
          configure: (proxy) => {
            proxy.on("proxyReq", (proxyReq) => {
              const timestamp = Math.floor(Date.now() / 1000).toString()
              proxyReq.setHeader("X-Request-Timestamp", timestamp)
              proxyReq.setHeader("Content-Type", "application/json")
              if (accessSecret) {
                proxyReq.setHeader("Authorization", `Bearer ${accessSecret}`)
              }
            })
          },
        },
      },
    },
  }
})
