"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
} from "recharts"
import { createClient } from "@/lib/supabase"

const tooltipStyle = {
  backgroundColor: "#0E0D19",
  border: "1px solid #2A2648",
  borderRadius: "4px",
  color: "#ECEAE7",
  fontSize: "12px",
  fontFamily: "JetBrains Mono",
}

export function CompletionChart() {
  const [data, setData] = useState<any[]>([])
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
        const chartData = []
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        
        for (let i = 29; i >= 0; i--) {
          const date = new Date(today)
          date.setDate(date.getDate() - i)
          
          const nextDay = new Date(date)
          nextDay.setDate(date.getDate() + 1)

          const dayTasks = allTasks.filter((t: any) => {
             const tDate = new Date(t.created_at)
             return tDate >= date && tDate < nextDay
          })

          chartData.push({
            date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
            completed: dayTasks.filter((t: any) => t.completed).length,
            total: dayTasks.length,
          })
        }
        setData(chartData)
      }
    }
    fetchData()
  }, [])

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <p className="mb-1 font-mono text-[10px] tracking-[0.25em] text-secondary uppercase">
          Completion curve // 30 days
        </p>
        <CardTitle className="font-display text-lg text-foreground">
          Done vs. planned
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#26244A"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#8E8AA8", fontSize: 11, fontFamily: "JetBrains Mono" }}
                interval="preserveStartEnd"
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#8E8AA8", fontSize: 11, fontFamily: "JetBrains Mono" }}
                allowDecimals={false}
              />
              <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "#8E8AA8" }} />
              <Line
                type="monotone"
                dataKey="completed"
                name="Completed"
                stroke="#7C6CFF"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5, fill: "#7C6CFF" }}
              />
              <Line
                type="monotone"
                dataKey="total"
                name="Planned"
                stroke="#4DE1FF"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
                activeDot={{ r: 5, fill: "#4DE1FF" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}