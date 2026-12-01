"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"
import { createClient } from "@/lib/supabase"

const tooltipStyle = {
  backgroundColor: "#0E0D19",
  border: "1px solid #2A2648",
  borderRadius: "4px",
  color: "#ECEAE7",
  fontSize: "12px",
  fontFamily: "JetBrains Mono",
}

export function CategoryChart() {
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
        const priorities = [
          { name: "High Priority", value: 0, color: "#FF5470" },
          { name: "Medium Priority", value: 0, color: "#D9A441" },
          { name: "Low Priority", value: 0, color: "#4DE1FF" },
        ]

        allTasks.forEach((task: any) => {
          if (task.priority === "high") priorities[0].value++
          else if (task.priority === "medium") priorities[1].value++
          else if (task.priority === "low") priorities[2].value++
        })

        setData(priorities.filter(p => p.value > 0)) // Only show ones with data
      }
    }
    fetchData()
  }, [])

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <p className="mb-1 font-mono text-[10px] tracking-[0.25em] text-secondary uppercase">
          Load scan // priority mix
        </p>
        <CardTitle className="font-display text-lg text-foreground">
          Tasks by priority
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          {data.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: number) => [value, "Tasks"]}
                />
                <Legend
                  layout="vertical"
                  align="right"
                  verticalAlign="middle"
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => (
                    <span className="font-mono text-xs text-muted-foreground">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center font-mono text-sm text-muted-foreground">
              No tasks to display
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}