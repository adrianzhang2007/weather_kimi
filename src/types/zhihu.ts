export interface ZhihuHotlistItem {
  Title: string
  Url: string
  ThumbnailUrl: string
  Summary: string
}

export interface ZhihuHotlistData {
  Total: number
  Items: ZhihuHotlistItem[]
}

export interface ZhihuApiResponse<T> {
  Code: number
  Message: string
  Data: T
}

export type ZhihuHotlistResponse = ZhihuApiResponse<ZhihuHotlistData>
