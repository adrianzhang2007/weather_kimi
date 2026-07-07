import { ExternalLink, RefreshCw, TrendingUp } from "lucide-react"
import { useZhihuHotlist } from "@/hooks/useZhihuHotlist"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

function handleMouseMove(event: React.MouseEvent<HTMLAnchorElement>) {
  const target = event.currentTarget
  const rect = target.getBoundingClientRect()
  target.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`)
  target.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`)
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-yellow-400 to-orange-500 text-sm font-bold text-black shadow-lg shadow-orange-500/25">
        1
      </div>
    )
  }
  if (rank === 2) {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-slate-200 to-slate-400 text-sm font-bold text-slate-900 shadow-lg shadow-slate-400/20">
        2
      </div>
    )
  }
  if (rank === 3) {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-600 to-amber-800 text-sm font-bold text-amber-100 shadow-lg shadow-amber-700/20">
        3
      </div>
    )
  }
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-background/80 text-sm font-semibold text-muted-foreground">
      {rank}
    </div>
  )
}

export function Hotlist() {
  const { items, total, loading, error, refetch } = useZhihuHotlist({ limit: 30 })

  return (
    <section className="py-10">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">实时热榜</h2>
            <p className="text-xs text-muted-foreground">Zhihu Hot List</p>
          </div>
          {total > 0 && (
            <Badge
              variant="secondary"
              className="ml-2 border border-primary/20 bg-primary/10 text-primary"
            >
              {total} 条
            </Badge>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={refetch}
          disabled={loading}
          className="gap-1.5 border-border/60 bg-background/60 hover:bg-primary/10 hover:text-primary"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          刷新
        </Button>
      </div>

      {error && (
        <Alert
          variant="destructive"
          className="mb-6 border-red-500/30 bg-red-500/10"
        >
          <AlertTitle>获取热榜失败</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-3">
        {loading &&
          Array.from({ length: 8 }).map((_, index) => (
            <div
              key={`skeleton-${index}`}
              className="card-tech flex items-start gap-4 p-4"
            >
              <Skeleton className="h-9 w-9 shrink-0 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          ))}

        {!loading &&
          items.map((item, index) => {
            const rank = index + 1
            return (
              <a
                key={item.Url + index}
                href={item.Url}
                target="_blank"
                rel="noopener noreferrer"
                className="card-tech group flex items-start gap-4 p-4 transition-all duration-300 hover:border-primary/40 hover:bg-card hover:glow-blue-sm"
                onMouseMove={handleMouseMove}
              >
                <RankBadge rank={rank} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-medium leading-snug text-foreground transition-colors group-hover:text-primary line-clamp-2">
                      {item.Title}
                    </h3>
                    <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                  {item.Summary && (
                    <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2">
                      {item.Summary}
                    </p>
                  )}
                </div>
                {item.ThumbnailUrl && (
                  <div className="hidden shrink-0 sm:block">
                    <img
                      src={item.ThumbnailUrl}
                      alt={item.Title}
                      className="h-16 w-24 rounded-lg border border-border/50 object-cover bg-muted"
                      loading="lazy"
                    />
                  </div>
                )}
              </a>
            )
          })}

        {!loading && items.length === 0 && !error && (
          <div className="card-tech flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <TrendingUp className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">暂无热榜数据</p>
          </div>
        )}
      </div>
    </section>
  )
}
