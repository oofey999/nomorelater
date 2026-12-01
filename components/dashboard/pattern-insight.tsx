"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Lightbulb } from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts"

const productivityData = [
  { hour: "6am", value: 20 },
  { hour: "8am", value: 45 },
  { hour: "10am", value: 85 },
  { hour: "12pm", value: 60 },
  { hour: "2pm", value: 50 },
  { hour: "4pm", value: 70 },
  { hour: "6pm", value: 40 },
  { hour: "8pm", value: 25 },
]

export function PatternInsight() {
  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <p className="mb-1 font-mono text-[10px] tracking-[0.25em] text-secondary uppercase">
          Daily curve // sample
        </p>
        <CardTitle className="font-display text-lg text-foreground">
          When you actually work
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={productivityData}>
              <XAxis
                dataKey="hour"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#8E8AA8", fontSize: 11, fontFamily: "JetBrains Mono" }}
              />
              <YAxis hide />
              <Tooltip
                cursor={{ fill: "rgba(124, 108, 255, 0.08)" }}
                contentStyle={{
                  backgroundColor: "#0E0D19",
                  border: "1px solid #2A2648",
                  borderRadius: "4px",
                  color: "#ECEAE7",
                  fontSize: "12px",
                  fontFamily: "JetBrains Mono",
                }}
                labelStyle={{ color: "#8E8AA8" }}
              />
              <Bar
                dataKey="value"
                fill="#7C6CFF"
                radius={[2, 2, 0, 0]}
                maxBarSize={32}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 border-l-2 border-secondary/70 bg-secondary/5 p-3">
          <p className="font-mono text-[10px] tracking-[0.25em] text-secondary uppercase">
            System note
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Your peak window reads 9–11 AM. Slot the hardest task there and
            save shallow work for the afternoon.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}