import { Zap } from "lucide-react"
import { Separator } from "@/components/ui/separator"

export function Footer() {
  return (
    <footer className="mt-auto py-10">
      <Separator className="mb-8 bg-border/60" />
      <div className="flex flex-col items-center justify-center gap-3 text-center">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <Zap className="h-4 w-4 text-primary" />
          <span>知乎热榜</span>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
          数据来源于知乎开放平台，仅供学习与交流使用。
          <br />
          设计风格：知乎科技蓝 · 深色玻璃态
        </p>
      </div>
    </footer>
  )
}
