import { Activity, Flame, Radio } from "lucide-react"

export function Hero() {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-border/40 bg-card/40 p-8 md:p-12 lg:p-16 mt-6 backdrop-blur-sm glow-blue">
      <div className="absolute inset-0 grid-tech opacity-40" />
      <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-[80px]" />
      <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-cyan-500/10 blur-[80px]" />

      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary backdrop-blur-sm">
          <Radio className="h-4 w-4 animate-pulse" />
          <span>实时同步知乎全网热度</span>
        </div>

        <h1 className="mt-6 text-5xl font-bold tracking-tight md:text-6xl lg:text-7xl">
          <span className="text-gradient">知乎热榜</span>
        </h1>

        <p className="mt-4 max-w-2xl text-lg text-muted-foreground md:text-xl">
          聚合当下最热门的问题与文章，以科技视角捕捉每一次思想碰撞。
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5 rounded-full border border-border/60 bg-background/60 px-3 py-1">
            <Activity className="h-4 w-4 text-primary" />
            <span>实时更新</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-border/60 bg-background/60 px-3 py-1">
            <Flame className="h-4 w-4 text-orange-400" />
            <span>热度追踪</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-border/60 bg-background/60 px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-cyan-400" />
            <span>科技视角</span>
          </div>
        </div>
      </div>
    </section>
  )
}
