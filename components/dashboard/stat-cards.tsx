"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, Target, Flame, Zap } from "lucide-react"
import { createClient } from "@/lib/supabase"
import { getUserXP, getLevelTitle, getXPForNextLevel } from "@/lib/xp"

function ProgressRing({ percentage }: { percentage: number }) {
  const radius = 30
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference

  return (
    <svg className="h-16 w-16 -rotate-90" viewBox="0 0 80 80">
      <circle
        cx="40"
        cy="40"
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        className="text-border"
      />
      <circle
        cx="40"
        cy="40"
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="butt"
        className="text-primary transition-all duration-1000"
      />
    </svg>
  )
}

interface StatCardsProps {
  xpRefreshKey?: number
}

export function StatCards({ xpRefreshKey = 0 }: StatCardsProps) {
  const [completedToday, setCompletedToday] = useState(0)
  const [totalToday, setTotalToday] = useState(0)
  const [focusScore, setFocusScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [loading, setLoading] = useState(true)

  // XP state
  const [xp, setXp] = useState(0)
  const [level, setLevel] = useState(1)
  const [xpLoading, setXpLoading] = useState(true)

  const supabase = createClient()

  useEffect(() => {
    const fetchStats = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const { data: allTasks } = await supabase
        .from("tasks")
        .select("*")
        .eq("user_id", user.id)

      if (allTasks) {
        const todaysTasks = allTasks.filter((t: any) => new Date(t.created_at) >= today)
        const completedTodays = todaysTasks.filter((t: any) => t.completed)

        setCompletedToday(completedTodays.length)
        setTotalToday(todaysTasks.length)

        const totalCompleted = allTasks.filter((t: any) => t.completed).length
        const score = allTasks.length > 0 ? Math.round((totalCompleted / allTasks.length) * 100) : 0
        setFocusScore(score)

        const completedDates = allTasks
          .filter((t: any) => t.completed)
          .map((t: any) => new Date(t.created_at).toDateString())

        const uniqueDates = [...new Set(completedDates)]
          .map(d => new Date(d))
          .sort((a, b) => b.getTime() - a.getTime())

        let currentStreak = 0
        let dateToCheck = new Date()
        dateToCheck.setHours(0, 0, 0, 0)

        if (uniqueDates.length > 0) {
          const latestDay = new Date(uniqueDates[0])
          latestDay.setHours(0, 0, 0, 0)

          const diffInDays = Math.floor((dateToCheck.getTime() - latestDay.getTime()) / (1000 * 60 * 60 * 24))

          if (diffInDays <= 1) {
            currentStreak = 1
            dateToCheck = latestDay

            for (let i = 1; i < uniqueDates.length; i++) {
              dateToCheck.setDate(dateToCheck.getDate() - 1)
              const testDate = new Date(uniqueDates[i])
              testDate.setHours(0, 0, 0, 0)
              if (testDate.getTime() === dateToCheck.getTime()) {
                currentStreak++
              } else {
                break
              }
            }
          }
        }
        setStreak(currentStreak)
      }
      setLoading(false)
    }

    fetchStats()
  }, [])

  // Separate effect so XP card re-fetches independently when xpRefreshKey changes
  useEffect(() => {
    const fetchXP = async () => {
      setXpLoading(true)
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setXpLoading(false); return }

      const xpData = await getUserXP(supabase, user.id)
      setXp(xpData.xp)
      setLevel(xpData.level)
      setXpLoading(false)
    }

    fetchXP()
  }, [xpRefreshKey])

  const xpForNext = getXPForNextLevel(level)
  const xpPercent = xpForNext > 0 ? Math.min(100, Math.round((xp / xpForNext) * 100)) : 100

  const statsList = [
    {
      title: "Completed / today",
      value: loading ? "—" : String(completedToday),
      subtitle: `of ${totalToday} tasks`,
      icon: CheckCircle2,
      color: "text-secondary",
      bgColor: "bg-secondary/10",
    },
    {
      title: "Focus score",
      value: loading ? "—" : `${focusScore}%`,
      subtitle: "all-time completion",
      icon: Target,
      color: "text-primary",
      bgColor: "bg-primary/10",
      ring: true,
      ringValue: focusScore,
    },
    {
      title: "Streak",
      value: loading ? "—" : String(streak),
      subtitle: "days in a row",
      icon: Flame,
      color: "text-[#D9A441]",
      bgColor: "bg-[#D9A441]/10",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {statsList.map((stat) => (
        <Card key={stat.title} className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-mono text-xs font-medium tracking-widest text-muted-foreground uppercase">
              {stat.title}
            </CardTitle>
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-sm border border-border ${stat.bgColor}`}
            >
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              {stat.ring ? (
                <div className="relative">
                  <ProgressRing percentage={stat.ringValue || 0} />
                  <span className="absolute inset-0 flex items-center justify-center font-display text-lg font-bold text-foreground">
                    {stat.value}
                  </span>
                </div>
              ) : (
                <span className="font-display text-4xl font-bold text-foreground">
                  {stat.value}
                </span>
              )}
            </div>
            <p className="mt-2 font-mono text-xs text-muted-foreground">
              {stat.subtitle}
            </p>
          </CardContent>
        </Card>
      ))}

      {/* ── Level / XP card ── */}
      <Card className="border-border bg-card">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="font-mono text-xs font-medium tracking-widest text-muted-foreground uppercase">
            Level &amp; XP
          </CardTitle>
          <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-border bg-primary/10">
            <Zap className="h-5 w-5 text-primary" />
          </div>
        </CardHeader>
        <CardContent>
          {xpLoading ? (
            <span className="font-display text-3xl font-bold text-foreground">—</span>
          ) : (
            <>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold text-foreground">
                  LVL {level}
                </span>
                <span className="font-mono text-xs tracking-widest text-primary uppercase text-glow">
                  {getLevelTitle(level)}
                </span>
              </div>

              {/* Progress bar */}
              <div className="mt-4">
                <div className="mb-1 flex justify-between font-mono text-[10px] text-muted-foreground">
                  <span>{xp} XP</span>
                  <span>{xpForNext} XP</span>
                </div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-700"
                    style={{ width: `${xpPercent}%` }}
                  />
                </div>
                <p className="mt-1 text-right font-mono text-[10px] text-muted-foreground">
                  {xpPercent}% to next level
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}