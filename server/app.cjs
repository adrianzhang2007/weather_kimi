const path = require("path")
const https = require("https")
const { URL } = require("url")
const express = require("express")

const app = express()
const PORT = process.env.PORT || 9000
const ACCESS_SECRET = process.env.ZHIHU_ACCESS_SECRET

function proxyRequest(targetUrl) {
  return new Promise((resolve, reject) => {
    const url = new URL(targetUrl)
    const options = {
      hostname: url.hostname,
      port: url.port || 443,
      path: url.pathname + url.search,
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Request-Timestamp": Math.floor(Date.now() / 1000).toString(),
      },
    }

    if (ACCESS_SECRET) {
      options.headers.Authorization = `Bearer ${ACCESS_SECRET}`
    }

    const req = https.request(options, (res) => {
      let data = ""
      res.on("data", (chunk) => {
        data += chunk
      })
      res.on("end", () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data,
        })
      })
    })

    req.on("error", (err) => {
      reject(err)
    })

    req.end()
  })
}

// 知乎热榜代理：前端请求 /api/zhihu/*，后端转发到知乎开放平台
app.use(async (req, res, next) => {
  if (!req.path.startsWith("/api/zhihu")) {
    return next()
  }

  try {
    const targetUrl = req.originalUrl.replace(/^\/api\/zhihu/, "/api/v1")
    const target = new URL(targetUrl, "https://developer.zhihu.com")

    const response = await proxyRequest(target.toString())

    res.status(response.statusCode)
    Object.entries(response.headers).forEach(([key, value]) => {
      res.setHeader(key, value)
    })
    res.setHeader("Access-Control-Allow-Origin", "*")
    res.send(response.body)
  } catch (err) {
    console.error("Proxy error:", err.message)
    res.status(502).json({ error: "Proxy error", message: err.message })
  }
})

// 静态文件服务：托管前端构建产物 dist/
app.use(express.static(path.join(__dirname, "..", "dist")))

// 兜底路由：支持前端 SPA，所有未知路由返回 index.html
app.use((req, res) => {
  res.sendFile(path.join(__dirname, "..", "dist", "index.html"))
})

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`)
})
