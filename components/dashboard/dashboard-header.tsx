"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase"
import { awardDailyLoginXP } from "@/lib/xp"

interface DashboardHeaderProps {
  onXPChange?: () => void
}

export function DashboardHeader({ onXPChange }: DashboardHeaderProps) {
  const [name, setName] = useState("...")
  const [tasksRemaining, setTasksRemaining] = useState(0)
  const supabase = createClient()

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Display name
      const displayName = user.user_metadata?.full_name || user.email?.split("@")[0] || "User"
      const capitalizedName = displayName.charAt(0).toUpperCase() + displayName.slice(1)
      setName(capitalizedName)

      // Remaining tasks count
      const { count } = await supabase
        .from("tasks")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("completed", false)

      setTasksRemaining(count || 0)

      // Daily login XP — safe to call every mount; no-ops if already awarded today
      const result = await awardDailyLoginXP(supabase, user.id)
      if (result !== null) {
        // XP was awarded (first login today) — refresh stat cards
        onXPChange?.()
      }
    }

    fetchData()
  }, [])

  const now = new Date()
  const hour = now.getHours()
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"
  const dateStr = now
    .toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    })
    .toUpperCase()

  return (
    <div className="mb-10">
      <p className="mb-2 font-mono text-xs tracking-[0.25em] text-secondary uppercase">
        Daily overview // {dateStr}
      </p>
      <div className="flex items-end gap-3">
        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
          {greeting}, {name}
        </h1>
        <span className="mb-1.5 h-2 w-2 rotate-45 bg-secondary box-glow-cyan" />
      </div>
      <p className="mt-2 font-mono text-sm text-muted-foreground">
        {tasksRemaining}{" "}
        {tasksRemaining === 1 ? "task" : "tasks"} on the list. Signal is{" "}
        <span
          className={tasksRemaining === 0 ? "text-secondary" : "text-primary"}
        >
          {tasksRemaining === 0 ? "clear" : "active"}
        </span>
        .
      </p>
    </div>
  )
}