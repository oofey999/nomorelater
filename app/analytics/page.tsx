import { CompletionChart } from "@/components/analytics/completion-chart"
import { HeatmapCalendar } from "@/components/analytics/heatmap-calendar"
import { CategoryChart } from "@/components/analytics/category-chart"
import { WeeklyReport } from "@/components/analytics/weekly-report"

export default function AnalyticsPage() {
  return (
    <div className="mx-auto max-w-7xl">
      {/* Header */}
      <div className="mb-10">
        <p className="mb-2 font-mono text-xs tracking-[0.25em] text-secondary uppercase">
          Telemetry // Your data
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
          Analytics
        </h1>
        <p className="mt-2 font-mono text-sm text-muted-foreground">
          Patterns over time. Where you stall, what you avoid, where you win.
        </p>
      </div>

      {/* Charts */}
      <div className="flex flex-col gap-8">
        <CompletionChart />

        <HeatmapCalendar />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <CategoryChart />
          <WeeklyReport />
        </div>
      </div>
    </div>
  )
}