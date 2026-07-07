import { useCallback, useEffect, useState } from "react"
import type { ZhihuHotlistItem, ZhihuHotlistResponse } from "@/types/zhihu"

const API_BASE_URL = "/api/zhihu"

interface UseZhihuHotlistOptions {
  limit?: number
}

interface UseZhihuHotlistResult {
  items: ZhihuHotlistItem[]
  total: number
  loading: boolean
  error: string | null
  refetch: () => void
}

export function useZhihuHotlist(options: UseZhihuHotlistOptions = {}): UseZhihuHotlistResult {
  const { limit = 30 } = options
  const [items, setItems] = useState<ZhihuHotlistItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchHotlist = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const url = `${API_BASE_URL}/content/hot_list?Limit=${encodeURIComponent(limit)}`

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      })

      if (!response.ok) {
        throw new Error(`请求失败：${response.status} ${response.statusText}`)
      }

      const result: ZhihuHotlistResponse = await response.json()

      if (result.Code !== 0) {
        throw new Error(result.Message || `接口错误码：${result.Code}`)
      }

      setItems(result.Data.Items || [])
      setTotal(result.Data.Total || 0)
    } catch (err) {
      setError(err instanceof Error ? err.message : "未知错误")
      setItems([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [limit])

  useEffect(() => {
    fetchHotlist()
  }, [fetchHotlist])

  return {
    items,
    total,
    loading,
    error,
    refetch: fetchHotlist,
  }
}
