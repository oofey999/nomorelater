import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Clock, Play, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import type { LucideIcon } from "lucide-react"

interface ModuleCardProps {
  title: string
  description: string
  icon: LucideIcon
  duration: string
  difficulty: "Beginner" | "Intermediate" | "Advanced"
  progress: number
  color: string
  onPlay?: () => void
}

const accentMap: Record<
  string,
  { text: string; iconBg: string; bar: string }
> = {
  violet: {
    text: "text-[#7C6CFF]",
    iconBg: "bg-[#7C6CFF]/10",
    bar: "bg-[#7C6CFF]/70",
  },
  cyan: {
    text: "text-[#4DE1FF]",
    iconBg: "bg-[#4DE1FF]/10",
    bar: "bg-[#4DE1FF]/70",
  },
  gold: {
    text: "text-[#D9A441]",
    iconBg: "bg-[#D9A441]/10",
    bar: "bg-[#D9A441]/70",
  },
  red: {
    text: "text-[#FF5470]",
    iconBg: "bg-[#FF5470]/10",
    bar: "bg-[#FF5470]/70",
  },
  pink: {
    text: "text-[#EE6B97]",
    iconBg: "bg-[#EE6B97]/10",
    bar: "bg-[#EE6B97]/70",
  },
}

const difficultyColors = {
  Beginner: "text-[#4DE1FF]",
  Intermediate: "text-[#D9A441]",
  Advanced: "text-[#FF5470]",
}

export function ModuleCard({
  title,
  description,
  icon: Icon,
  duration,
  difficulty,
  progress,
  color,
  onPlay,
}: ModuleCardProps) {
  const accent = accentMap[color] || accentMap.violet
  const isCompleted = progress === 100

  return (
    <Card className="corner-cut group relative flex flex-col overflow-hidden border-border bg-card transition-colors hover:border-primary/50">
      {/* Top accent bar */}
      <div className={cn("h-0.5 w-full", accent.bar)} />

      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-sm border border-border",
              accent.iconBg
            )}
          >
            <Icon className={cn("h-5 w-5", accent.text)} />
          </div>
          {isCompleted && (
            <CheckCircle2 className="h-5 w-5 text-[#4DE1FF] box-glow-cyan" />
          )}
        </div>
        <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
          {title}
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </CardHeader>

      <CardContent className="pb-4">
        <div className="flex items-center gap-4 font-mono text-xs tracking-widest uppercase">
          <span className={difficultyColors[difficulty]}>{difficulty}</span>
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            {duration}
          </span>
        </div>

        {progress > 0 && (
          <div className="mt-4">
            <div className="mb-1 flex items-center justify-between font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
              <span>Progress</span>
              <span className="text-foreground">{progress}%</span>
            </div>
            <Progress value={progress} className="h-1 bg-border" />
          </div>
        )}
      </CardContent>

      <CardFooter className="mt-auto">
        <Button
          onClick={onPlay}
          className={cn(
            "w-full rounded-sm font-mono text-xs tracking-widest uppercase",
            isCompleted
              ? "bg-[#4DE1FF]/10 text-[#4DE1FF] hover:bg-[#4DE1FF]/20"
              : "bg-primary text-primary-foreground hover:bg-primary/90"
          )}
        >
          {isCompleted ? (
            "Review"
          ) : progress > 0 ? (
            <>
              <Play className="mr-2 h-4 w-4" />
              Continue
            </>
          ) : (
            <>
              <Play className="mr-2 h-4 w-4" />
              Start
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}