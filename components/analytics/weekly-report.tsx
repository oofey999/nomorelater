"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, TrendingUp, TrendingDown, Minus } from "lucide-react"
import { createClient } from "@/lib/supabase"

const trendIcons = {
  up: TrendingUp,
  down: TrendingDown,
  neutral: Minus,
}

const trendColors = {
  up: "text-[#4DE1FF]",
  down: "text-[#FF5470]",
  neutral: "text-muted-foreground",
}

export function WeeklyReport() {
  const [reportData, setReportData] = useState<any[]>([])
  const [summaryText, setSummaryText] = useState("Loading...")
  const supabase = createClient()

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: allTasks } = await supabase
        .from("tasks")
        .select("*")
        .eq("user_id", user.id)

      if (allTasks) {
        const today = new Date()
        const oneWeekAgo = new Date(today)
        oneWeekAgo.setDate(today.getDate() - 7)
        
        const twoWeeksAgo = new Date(oneWeekAgo)
        twoWeeksAgo.setDate(oneWeekAgo.getDate() - 7)
        
        const thisWeekTasks = allTasks.filter((t: any) => new Date(t.created_at) >= oneWeekAgo)
        const lastWeekTasks = allTasks.filter((t: any) => {
          const tDate = new Date(t.created_at)
          return tDate >= twoWeeksAgo && tDate < oneWeekAgo
        })

        const thisWeekCompleted = thisWeekTasks.filter((t: any) => t.completed).length
        const lastWeekCompleted = lastWeekTasks.filter((t: any) => t.completed).length
        
        let completedChange = "0%"
        let completedTrend = "neutral"
        if (lastWeekCompleted > 0) {
          const diff = ((thisWeekCompleted - lastWeekCompleted) / lastWeekCompleted) * 100
          completedChange = `${diff > 0 ? '+' : ''}${Math.round(diff)}%`
          completedTrend = diff > 0 ? "up" : (diff < 0 ? "down" : "neutral")
        } else if (thisWeekCompleted > 0) {
          completedChange = "+100%"
          completedTrend = "up"
        }

        const data = [
          {
            metric: "Tasks Completed",
            value: String(thisWeekCompleted),
            change: completedChange,
            trend: completedTrend,
          },
          {
            metric: "Tasks Added",
            value: String(thisWeekTasks.length),
            change: "N/A",
            trend: "neutral",
          },
          {
            metric: "Recent Priority",
            value: thisWeekTasks.filter((t: any) => t.priority === 'high').length > 0 ? 'High' : 'Medium',
            change: "0%",
            trend: "neutral",
          },
          {
            metric: "Unfinished",
            value: String(thisWeekTasks.filter((t: any) => !t.completed).length),
            change: "0%",
            trend: "neutral",
          },
        ]
        
        setReportData(data)
        setSummaryText(`You closed ${thisWeekCompleted} tasks in the last 7 days. Keep the loop turning.`)
      }
    }
    fetchData()
  }, [])

  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <p className="mb-1 font-mono text-[10px] tracking-[0.25em] text-secondary uppercase">
            Status report // 7 days
          </p>
          <CardTitle className="font-display text-lg text-foreground">
            Weekly report
          </CardTitle>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="rounded-sm border-border bg-transparent font-mono text-xs tracking-widest uppercase hover:bg-accent"
          onClick={() => typeof window !== "undefined" && window.print()}
        >
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
      </CardHeader>
      <CardContent>
        {reportData.length > 0 ? (
          <div className="grid grid-cols-2 gap-px border border-border/70 bg-border/40 sm:grid-cols-4">
            {reportData.map((item) => {
              const TrendIcon = trendIcons[item.trend as keyof typeof trendIcons]
              return (
                <div key={item.metric} className="bg-card p-4">
                  <p className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
                    {item.metric}
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold text-foreground">
                    {item.value}
                  </p>
                  <div
                    className={`mt-2 flex items-center gap-1 font-mono text-xs ${
                      trendColors[item.trend as keyof typeof trendColors]
                    }`}
                  >
                    <TrendIcon className="h-4 w-4" />
                    {item.change}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="flex h-32 items-center justify-center font-mono text-sm text-muted-foreground">
            Loading report data...
          </div>
        )}

        <div className="mt-6 border-l-2 border-primary/70 bg-primary/5 p-4">
          <h4 className="font-mono text-[10px] tracking-[0.25em] text-primary uppercase">
            Summary
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {summaryText}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}