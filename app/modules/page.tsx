"use client"

import { useEffect, useState } from "react"
import { ModuleCard } from "@/components/modules/module-card"
import { createClient } from "@/lib/supabase"
import { ModulePlayer } from "@/components/modules/module-player"
import { LevelUpModal } from "@/components/dashboard/level-up-modal"
import {
  Wind,
  RotateCcw,
  Gift,
  Target,
  Brain,
  Heart,
  Zap,
  Sparkles,
} from "lucide-react"

const initialModules = [
  {
    title: "5-Minute Mindfulness Reset",
    description: "A quick breathing exercise to reset your focus and reduce anxiety when you feel overwhelmed.",
    icon: Wind,
    duration: "5 min",
    difficulty: "Beginner" as const,
    progress: 0,
    color: "cyan",
  },
  {
    title: "Breaking the Avoidance Loop",
    description: "Understand why you avoid tasks and learn practical techniques to break the cycle.",
    icon: RotateCcw,
    duration: "15 min",
    difficulty: "Intermediate" as const,
    progress: 0,
    color: "violet",
  },
  {
    title: "Reward Yourself Right",
    description: "Learn the science of intrinsic vs extrinsic motivation and how to reward progress effectively.",
    icon: Gift,
    duration: "12 min",
    difficulty: "Beginner" as const,
    progress: 0,
    color: "gold",
  },
  {
    title: "Goal Setting That Works",
    description: "Move beyond SMART goals with cognitive strategies that actually drive action.",
    icon: Target,
    duration: "20 min",
    difficulty: "Intermediate" as const,
    progress: 0,
    color: "red",
  },
  {
    title: "Defeating Perfectionism",
    description: "Challenge all-or-nothing thinking and learn to embrace good enough.",
    icon: Brain,
    duration: "18 min",
    difficulty: "Advanced" as const,
    progress: 0,
    color: "pink",
  },
  {
    title: "Self-Compassion Practice",
    description: "Replace self-criticism with self-compassion to build lasting motivation.",
    icon: Heart,
    duration: "10 min",
    difficulty: "Beginner" as const,
    progress: 0,
    color: "cyan",
  },
  {
    title: "Energy Management",
    description: "Align your tasks with your natural energy rhythms for peak performance.",
    icon: Zap,
    duration: "15 min",
    difficulty: "Intermediate" as const,
    progress: 0,
    color: "violet",
  },
  {
    title: "Cognitive Restructuring",
    description: "Advanced techniques to identify and challenge unhelpful thought patterns.",
    icon: Sparkles,
    duration: "25 min",
    difficulty: "Advanced" as const,
    progress: 0,
    color: "gold",
  },
]

export default function ModulesPage() {
  const [modules, setModules] = useState(initialModules)
  const [stats, setStats] = useState({
    completed: 0,
    inProgress: 0,
    notStarted: initialModules.length,
    totalTime: "0h",
  })
  const [selectedModule, setSelectedModule] = useState<string | null>(null)
  const [levelUpData, setLevelUpData] = useState<{ level: number; title: string } | null>(null)
  const [refetchKey, setRefetchKey] = useState(0)

  const supabase = createClient()

  useEffect(() => {
    const fetchProgress = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: progressData } = await supabase
        .from("module_progress")
        .select("*")
        .eq("user_id", user.id)

      if (progressData) {
        let comp = 0
        let inProg = 0
        let notStart = 0
        let totalMins = 0

        const updatedModules = initialModules.map((mod) => {
          const userMod = progressData.find(p => p.module_id === mod.title)
          const currentProgress = userMod ? userMod.progress : 0
          
          if (currentProgress === 100) {
             comp++
             totalMins += parseInt(mod.duration)
          } else if (currentProgress > 0) {
             inProg++
             totalMins += (parseInt(mod.duration) * (currentProgress / 100))
          } else {
             notStart++
          }

          return { ...mod, progress: currentProgress }
        })

        setModules(updatedModules)
        
        let timeStr = `${Math.round(totalMins)}m`
        if (totalMins >= 60) {
          const hrs = Math.floor(totalMins / 60)
          const mins = Math.round(totalMins % 60)
          timeStr = mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`
        }

        setStats({
          completed: comp,
          inProgress: inProg,
          notStarted: notStart,
          totalTime: timeStr,
        })
      }
    }
    fetchProgress()
  }, [refetchKey])

  return (
    <div className="mx-auto max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <p className="mb-2 font-mono text-xs tracking-[0.25em] text-secondary uppercase">
          Training // CBT
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
          Modules
        </h1>
        <p className="mt-2 font-mono text-sm text-muted-foreground">
          Science-backed exercises to clear the emotional block that causes
          procrastination.
        </p>
      </div>

      {/* Progress Overview */}
      <div className="mb-10 grid grid-cols-2 gap-4 border border-border/70 bg-card/60 p-6 sm:grid-cols-4">
        {[
          { label: "Completed", value: stats.completed },
          { label: "In progress", value: stats.inProgress },
          { label: "Not started", value: stats.notStarted },
          { label: "Time logged", value: stats.totalTime },
        ].map((s, i) => (
          <div key={s.label} className={i > 0 ? "border-l border-border/40 pl-6" : ""}>
            <p className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
              {s.label}
            </p>
            <p className="mt-1 font-display text-3xl font-bold text-foreground">
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {/* Module Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {modules.map((module) => (
          <ModuleCard
            key={module.title}
            {...module}
            onPlay={() => setSelectedModule(module.title)}
          />
        ))}
      </div>

      {/* Module Player Modal */}
      {selectedModule && (
        <ModulePlayer
          moduleTitle={selectedModule}
          isOpen={!!selectedModule}
          onClose={() => setSelectedModule(null)}
          onComplete={(newLevelData) => {
            setRefetchKey((prev) => prev + 1)
            if (newLevelData) {
              setLevelUpData(newLevelData)
            }
          }}
        />
      )}

      {/* Level Up celebration */}
      {levelUpData && (
        <LevelUpModal
          level={levelUpData.level}
          onDismiss={() => setLevelUpData(null)}
        />
      )}
    </div>
  )
}