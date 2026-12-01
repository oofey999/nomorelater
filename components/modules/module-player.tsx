"use client"

import { useState, useEffect, useRef } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  X,
  Award,
  Sparkles,
  Smile,
  AlertCircle,
  Clock,
  Heart,
  Zap,
} from "lucide-react"
import { createClient } from "@/lib/supabase"
import { awardXP, getLevelTitle } from "@/lib/xp"

interface ModulePlayerProps {
  moduleTitle: string
  isOpen: boolean
  onClose: () => void
  onComplete: (newLevelData: { level: number; title: string } | null) => void
}

export function ModulePlayer({
  moduleTitle,
  isOpen,
  onClose,
  onComplete,
}: ModulePlayerProps) {
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  // Module state variables
  // 1. Mindfulness
  const [timeLeft, setTimeLeft] = useState(60)
  const [isActive, setIsActive] = useState(false)
  const [breathPhase, setBreathPhase] = useState<"Inhale" | "Hold" | "Exhale">("Inhale")
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // 2. Avoidance Loop
  const [avoidedTask, setAvoidedTask] = useState("")
  const [avoidedEmotion, setAvoidedEmotion] = useState("")
  const [tinyAction, setTinyAction] = useState("")

  // 3. Reward Yourself
  const [quizAnswers, setQuizAnswers] = useState<number[]>([-1, -1, -1])
  const [showQuizResults, setShowQuizResults] = useState(false)

  // 4. Goal Setting
  const [goal, setGoal] = useState("")
  const [microSteps, setMicroSteps] = useState(["", "", ""])
  const [goalTrigger, setGoalTrigger] = useState("")

  // 5. Perfectionism
  const [perfThought, setPerfThought] = useState("")
  const [perfDistortion, setPerfDistortion] = useState("")
  const [perfReframe, setPerfReframe] = useState("")

  // 6. Self-Compassion
  const [kindnessLetter, setKindnessLetter] = useState("")

  // 7. Energy Management
  const [energyPeak, setEnergyPeak] = useState("")
  const [matchedTasks, setMatchedTasks] = useState<Record<string, string>>({})

  // 8. Cognitive Restructuring
  const [cbtSituation, setCbtSituation] = useState("")
  const [cbtAutomaticThought, setCbtAutomaticThought] = useState("")
  const [cbtAnxietyBefore, setCbtAnxietyBefore] = useState(50)
  const [cbtEvidenceFor, setCbtEvidenceFor] = useState("")
  const [cbtEvidenceAgainst, setCbtEvidenceAgainst] = useState("")
  const [cbtBalancedThought, setCbtBalancedThought] = useState("")
  const [cbtAnxietyAfter, setCbtAnxietyAfter] = useState(50)

  // Reset module state when opened
  useEffect(() => {
    if (isOpen) {
      setStep(0)
      setTimeLeft(60)
      setIsActive(false)
      setBreathPhase("Inhale")
      setAvoidedTask("")
      setAvoidedEmotion("")
      setTinyAction("")
      setQuizAnswers([-1, -1, -1])
      setShowQuizResults(false)
      setGoal("")
      setMicroSteps(["", "", ""])
      setGoalTrigger("")
      setPerfThought("")
      setPerfDistortion("")
      setPerfReframe("")
      setKindnessLetter("")
      setEnergyPeak("")
      setMatchedTasks({})
      setCbtSituation("")
      setCbtAutomaticThought("")
      setCbtAnxietyBefore(50)
      setCbtEvidenceFor("")
      setCbtEvidenceAgainst("")
      setCbtBalancedThought("")
      setCbtAnxietyAfter(50)
    }
  }, [isOpen, moduleTitle])

  // Mindfulness Breathing Pacer Timer
  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          const nextTime = prev - 1
          // Switch phase every 4 seconds
          const phaseSec = (60 - nextTime) % 12
          if (phaseSec < 4) {
            setBreathPhase("Inhale")
          } else if (phaseSec < 8) {
            setBreathPhase("Hold")
          } else {
            setBreathPhase("Exhale")
          }
          return nextTime
        })
      }, 1000)
    } else if (timeLeft === 0) {
      setIsActive(false)
      if (timerRef.current) clearInterval(timerRef.current)
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isActive, timeLeft])

  const toggleTimer = () => {
    setIsActive(!isActive)
  }

  const resetTimer = () => {
    setIsActive(false)
    setTimeLeft(60)
    setBreathPhase("Inhale")
  }

  // Handle Module completion
  const handleFinishModule = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setLoading(false)
      onClose()
      return
    }

    try {
      // 1. Save progress in module_progress
      await supabase.from("module_progress").upsert(
        {
          user_id: user.id,
          module_id: moduleTitle,
          progress: 100,
        },
        { onConflict: "user_id,module_id" }
      )

      // 2. Award +100 XP to the user
      const result = await awardXP(supabase, user.id, 100)

      setLoading(false)
      onClose()

      // 3. Callback with level up event details if triggered
      if (result.leveledUp) {
        onComplete({
          level: result.newLevel,
          title: getLevelTitle(result.newLevel),
        })
      } else {
        onComplete(null)
      }
    } catch (e) {
      console.error("Failed to complete module:", e)
      setLoading(false)
      onClose()
    }
  }

  // Define content and steps for each module
  const renderModuleStepContent = () => {
    switch (moduleTitle) {
      // 1. Mindfulness Reset
      case "5-Minute Mindfulness Reset":
        if (step === 0) {
          return (
            <div className="flex flex-col items-center gap-6 text-center py-4">
              <div className="relative flex items-center justify-center">
                {/* Expanding breathing bubble */}
                <div
                  className={`absolute h-40 w-40 rounded-full bg-secondary/10 transition-all duration-[4000ms] ease-in-out ${
                    isActive
                      ? breathPhase === "Inhale"
                        ? "scale-125 bg-secondary/20"
                        : breathPhase === "Exhale"
                        ? "scale-90 bg-secondary/5"
                        : "scale-125 bg-secondary/15"
                      : "scale-100"
                  }`}
                />
                <div className="z-10 flex h-32 w-32 flex-col items-center justify-center rounded-full bg-card border-2 border-secondary">
                  <span className="text-xl font-bold text-foreground animate-pulse">
                    {isActive ? breathPhase : "Ready"}
                  </span>
                  {isActive && (
                    <span className="text-xs text-muted-foreground mt-1">
                      {timeLeft}s left
                    </span>
                  )}
                </div>
              </div>

              <div className="max-w-xs">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Follow the breathing guide to calm your nervous system. Inhale as the circle expands, hold, and exhale as it shrinks.
                </p>
              </div>

              <div className="flex gap-4">
                <Button onClick={toggleTimer} variant={isActive ? "outline" : "default"} size="sm" className="text-xs">
                  {isActive ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                  {isActive ? "Pause" : timeLeft === 60 ? "Start" : "Resume"}
                </Button>
                <Button onClick={resetTimer} variant="secondary" size="sm" className="text-xs">
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Reset
                </Button>
                {timeLeft > 0 && (
                  <Button onClick={() => setTimeLeft(0)} variant="ghost" size="sm" className="text-[10px] text-muted-foreground hover:text-foreground">
                    Skip (Testing)
                  </Button>
                )}
              </div>

              {timeLeft === 0 && (
                <div className="mt-2 flex flex-col items-center gap-2 text-secondary">
                  <CheckCircle2 className="h-8 w-8 box-glow-cyan" />
                  <p className="font-semibold text-sm">Mindfulness session completed!</p>
                </div>
              )}
            </div>
          )
        }
        break

      // 2. Breaking the Avoidance Loop
      case "Breaking the Avoidance Loop":
        if (step === 0) {
          return (
            <div className="flex flex-col gap-4 py-2">
              <label className="text-sm font-medium text-foreground">
                What task are you currently procrastinating or avoiding?
              </label>
              <Input
                placeholder="e.g. Finishing the computer science essay"
                value={avoidedTask}
                onChange={(e) => setAvoidedTask(e.target.value)}
                className="bg-background border-border text-foreground text-sm"
              />
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Naming the specific task takes away its power and makes it a concrete target.
              </p>
            </div>
          )
        } else if (step === 1) {
          const emotions = ["Anxiety / Fear", "Boredom", "Self-Doubt", "Confusion", "Overwhelm", "Perfectionism"]
          return (
            <div className="flex flex-col gap-4 py-2">
              <label className="text-sm font-medium text-foreground">
                Procrastination is an emotional regulation problem, not a time management one. What uncomfortable feeling does this task trigger in you?
              </label>
              <div className="grid grid-cols-2 gap-3">
                {emotions.map((emo) => (
                  <Button
                    key={emo}
                    variant={avoidedEmotion === emo ? "default" : "outline"}
                    className="justify-start text-xs border-border h-9"
                    onClick={() => setAvoidedEmotion(emo)}
                  >
                    {emo}
                  </Button>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed">
                By recognizing the emotion, we separate the uncomfortable feeling from the action itself.
              </p>
            </div>
          )
        } else if (step === 2) {
          return (
            <div className="flex flex-col gap-4 py-2">
              <label className="text-sm font-medium text-foreground">
                Let&apos;s lower the bar. What is one tiny, 5-minute action you can take right now to break the ice?
              </label>
              <Input
                placeholder="e.g. Open Microsoft Word and type just one sentence."
                value={tinyAction}
                onChange={(e) => setTinyAction(e.target.value)}
                className="bg-background border-border text-foreground text-sm"
              />
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                A 5-minute task requires very little emotional energy. Once you start, momentum usually takes over!
              </p>
            </div>
          )
        }
        break

      // 3. Reward Yourself Right
      case "Reward Yourself Right":
        const questions = [
          {
            q: "Which type of reward is more sustainable for building long-term productivity habits?",
            opts: [
              "Intrinsic (finding satisfaction in the growth or task alignment itself)",
              "Extrinsic (treating yourself to a candy, social media, or a game)",
            ],
            correct: 0,
          },
          {
            q: "What is the danger of relying purely on extrinsic rewards for everyday tasks?",
            opts: [
              "The Overjustification Effect: it can actually decrease your natural interest in the task over time.",
              "It makes tasks too easy and causes you to lose focus.",
            ],
            correct: 0,
          },
          {
            q: "What is the best way to structure extrinsic rewards for procrastination tasks?",
            opts: [
              "Wait until the end of the month and buy something huge.",
              "Give them immediately after finishing a small chunk of work, keeping them proportional.",
            ],
            correct: 1,
          },
        ]

        if (step < 3) {
          const currentQ = questions[step]
          return (
            <div className="flex flex-col gap-4 py-2">
              <p className="text-xs text-primary font-bold uppercase tracking-wider">
                Question {step + 1} of 3
              </p>
              <p className="text-sm font-semibold text-foreground leading-relaxed">
                {currentQ.q}
              </p>
              <div className="flex flex-col gap-3">
                {currentQ.opts.map((opt, i) => (
                  <Button
                    key={opt}
                    variant={quizAnswers[step] === i ? "default" : "outline"}
                    className="justify-start text-left text-xs whitespace-normal h-auto py-2.5 px-4 border-border"
                    onClick={() => {
                      const updated = [...quizAnswers]
                      updated[step] = i
                      setQuizAnswers(updated)
                    }}
                  >
                    {opt}
                  </Button>
                ))}
              </div>
            </div>
          )
        } else if (step === 3) {
          const score = quizAnswers.filter((ans, idx) => ans === questions[idx].correct).length
          return (
            <div className="flex flex-col items-center gap-4 text-center py-4">
              <Award className="h-12 w-12 text-[#D9A441]" />
              <div>
                <h3 className="text-lg font-bold text-foreground">Quiz Completed!</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  You scored {score}/3 correct answers.
                </p>
              </div>
              <div className="max-w-xs text-[11px] text-muted-foreground bg-[#D9A441]/5 border border-[#D9A441]/20 rounded-lg p-3 mt-2 leading-relaxed">
                <strong>Intrinsic Key:</strong> Reward yourself with breaks, a sense of completion, or pride. If using extrinsic rewards, keep them small, immediate, and proportional to the task done!
              </div>
            </div>
          )
        }
        break

      // 4. Goal Setting
      case "Goal Setting That Works":
        if (step === 0) {
          return (
            <div className="flex flex-col gap-4 py-2">
              <label className="text-sm font-medium text-foreground">
                What is a major goal you want to achieve this week?
              </label>
              <Input
                placeholder="e.g. Build the prototype for the physics experiment"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="bg-background border-border text-foreground text-sm"
              />
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Vague goals cause anxiety. Deconstructing them into micro-steps makes them approachable.
              </p>
            </div>
          )
        } else if (step === 1) {
          return (
            <div className="flex flex-col gap-4 py-2">
              <label className="text-sm font-medium text-foreground">
                Break this goal down into 3 micro-steps that take under 15 minutes each:
              </label>
              <div className="flex flex-col gap-3">
                {microSteps.map((stepVal, i) => (
                  <Input
                    key={i}
                    placeholder={`Micro-step ${i + 1}`}
                    value={stepVal}
                    onChange={(e) => {
                      const updated = [...microSteps]
                      updated[i] = e.target.value
                      setMicroSteps(updated)
                    }}
                    className="bg-background border-border text-foreground text-sm"
                  />
                ))}
              </div>
            </div>
          )
        } else if (step === 2) {
          return (
            <div className="flex flex-col gap-4 py-2">
              <label className="text-sm font-medium text-foreground">
                Create a clear implementation trigger: &quot;When I [Trigger Event], I will [Micro-step 1].&quot;
              </label>
              <Input
                placeholder="e.g. When I sit down at my desk and open my laptop..."
                value={goalTrigger}
                onChange={(e) => setGoalTrigger(e.target.value)}
                className="bg-background border-border text-foreground text-sm"
              />
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Associating the task with a concrete situational cue (Trigger Event) increases completion rate by 2-3x.
              </p>
            </div>
          )
        }
        break

      // 5. Perfectionism
      case "Defeating Perfectionism":
        if (step === 0) {
          return (
            <div className="flex flex-col gap-4 py-2">
              <label className="text-sm font-medium text-foreground">
                Enter an all-or-nothing or perfectionist thought you have about your work:
              </label>
              <Textarea
                placeholder="e.g. If this essay isn't perfect, I'm going to get an F and ruin my GPA."
                value={perfThought}
                onChange={(e) => setPerfThought(e.target.value)}
                className="bg-background border-border text-foreground min-h-[80px] text-sm"
              />
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Perfectionist thoughts increase distress, locking you into procrastination as a coping mechanism.
              </p>
            </div>
          )
        } else if (step === 1) {
          const distortions = [
            "All-or-Nothing Thinking (I'm either perfect or a failure)",
            "Catastrophizing (Predicting the worst possible outcome)",
            "Should Statements (I must do this without making mistakes)",
            "Emotional Reasoning (I feel anxious, so it must be dangerous)",
          ]
          return (
            <div className="flex flex-col gap-4 py-2">
              <label className="text-sm font-medium text-foreground">
                Identify the cognitive distortion present in your thought:
              </label>
              <div className="flex flex-col gap-3">
                {distortions.map((dist) => (
                  <Button
                    key={dist}
                    variant={perfDistortion === dist ? "default" : "outline"}
                    className="justify-start text-xs border-border text-left h-auto py-2 px-3 whitespace-normal"
                    onClick={() => setPerfDistortion(dist)}
                  >
                    {dist}
                  </Button>
                ))}
              </div>
            </div>
          )
        } else if (step === 2) {
          return (
            <div className="flex flex-col gap-4 py-2">
              <label className="text-sm font-medium text-foreground">
                Reframe this into a compassionate, realistic alternative. Done is better than perfect!
              </label>
              <Textarea
                placeholder="e.g. I can write a messy first draft and refine it later. An imperfect draft completed is better than a perfect draft that only exists in my head."
                value={perfReframe}
                onChange={(e) => setPerfReframe(e.target.value)}
                className="bg-background border-border text-foreground min-h-[80px] text-sm"
              />
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Shifting from &quot;perfect&quot; to &quot;done&quot; lowers emotional resistance.
              </p>
            </div>
          )
        }
        break

      // 6. Self-Compassion
      case "Self-Compassion Practice":
        if (step === 0) {
          return (
            <div className="flex flex-col gap-4 py-2">
              <label className="text-sm font-medium text-foreground">
                Write a short kind letter to yourself regarding a recent task you delayed. Treat yourself like a dear friend struggling with procrastination.
              </label>
              <Textarea
                placeholder="e.g. Hey, it's okay that you felt overwhelmed by the project yesterday. You are working hard and it's completely normal to feel stressed. Let's take it one step at a time today."
                value={kindnessLetter}
                onChange={(e) => setKindnessLetter(e.target.value)}
                className="bg-background border-border text-foreground min-h-[120px] text-sm"
              />
              <div className="flex items-start gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3 mt-2">
                <Heart className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <p className="text-[10px] text-muted-foreground leading-relaxed">
                  Studies show that forgiving yourself for procrastinating reduces future procrastination. Compassion reduces the stress that causes avoidance in the first place.
                </p>
              </div>
            </div>
          )
        }
        break

      // 7. Energy Management
      case "Energy Management":
        if (step === 0) {
          const times = ["Morning (8am - 12pm)", "Afternoon (12pm - 4pm)", "Evening (4pm - 8pm)", "Night (8pm - 12am)"]
          return (
            <div className="flex flex-col gap-4 py-2">
              <label className="text-sm font-medium text-foreground">
                Select the time of day when your natural cognitive focus and energy are typically at their peak:
              </label>
              <div className="grid grid-cols-2 gap-3">
                {times.map((t) => (
                  <Button
                    key={t}
                    variant={energyPeak === t ? "default" : "outline"}
                    className="justify-start text-xs border-border h-10 px-3 whitespace-normal text-left"
                    onClick={() => setEnergyPeak(t)}
                  >
                    {t}
                  </Button>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed">
                Aligning heavy cognitive work with energy peaks ensures you work with your body, not against it.
              </p>
            </div>
          )
        } else if (step === 1) {
          const matchingOptions = [
            { id: "task1", label: "Drafting a project proposal" },
            { id: "task2", label: "Cleaning up your inbox" },
            { id: "task3", label: "Solving a complex math problem" },
            { id: "task4", label: "Organizing desktop files" },
          ]
          return (
            <div className="flex flex-col gap-3 py-1">
              <label className="text-xs font-semibold text-foreground">
                Match these tasks to the correct energy periods:
              </label>
              <div className="flex flex-col gap-2">
                {matchingOptions.map((opt) => (
                  <div key={opt.id} className="flex items-center justify-between p-2 rounded-lg border border-border bg-background/50 text-[11px]">
                    <span className="text-foreground font-medium pr-1">{opt.label}</span>
                    <div className="flex gap-1 shrink-0">
                      <Button
                        size="sm"
                        variant={matchedTasks[opt.id] === "Peak" ? "default" : "outline"}
                        className="text-[9px] px-2 h-7"
                        onClick={() => setMatchedTasks(prev => ({ ...prev, [opt.id]: "Peak" }))}
                      >
                        Peak Focus
                      </Button>
                      <Button
                        size="sm"
                        variant={matchedTasks[opt.id] === "Valley" ? "default" : "outline"}
                        className="text-[9px] px-2 h-7"
                        onClick={() => setMatchedTasks(prev => ({ ...prev, [opt.id]: "Valley" }))}
                      >
                        Low Energy
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        }
        break

      // 8. Cognitive Restructuring (CBT Worksheet)
      case "Cognitive Restructuring":
        if (step === 0) {
          return (
            <div className="flex flex-col gap-3 py-1">
              <label className="text-xs font-medium text-foreground">
                Describe the situation triggering your urge to procrastinate:
              </label>
              <Input
                placeholder="e.g. Studying for the upcoming midterm tomorrow."
                value={cbtSituation}
                onChange={(e) => setCbtSituation(e.target.value)}
                className="bg-background border-border text-foreground text-sm h-9"
              />
              <label className="text-xs font-medium text-foreground mt-1">
                What automatic negative thoughts are running through your mind?
              </label>
              <Input
                placeholder="e.g. I am going to fail this exam anyway, so studying is pointless."
                value={cbtAutomaticThought}
                onChange={(e) => setCbtAutomaticThought(e.target.value)}
                className="bg-background border-border text-foreground text-sm h-9"
              />
            </div>
          )
        } else if (step === 1) {
          return (
            <div className="flex flex-col gap-4 py-2">
              <label className="text-sm font-medium text-foreground">
                Rate the intensity of your anxiety or urge to procrastinate (1-100%):
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={cbtAnxietyBefore}
                  onChange={(e) => setCbtAnxietyBefore(Number(e.target.value))}
                  className="flex-1 accent-primary bg-border h-2 rounded-lg"
                />
                <span className="text-sm font-bold text-foreground w-12 text-right">
                  {cbtAnxietyBefore}%
                </span>
              </div>
            </div>
          )
        } else if (step === 2) {
          return (
            <div className="flex flex-col gap-3 py-1">
              <label className="text-xs font-medium text-foreground">
                What evidence supports this negative thought?
              </label>
              <Input
                placeholder="e.g. I struggled on the last practice set."
                value={cbtEvidenceFor}
                onChange={(e) => setCbtEvidenceFor(e.target.value)}
                className="bg-background border-border text-foreground text-sm h-9"
              />
              <label className="text-xs font-medium text-foreground mt-1">
                What evidence contradicts this negative thought?
              </label>
              <Input
                placeholder="e.g. I passed all previous exams when I studied. Struggles are normal."
                value={cbtEvidenceAgainst}
                onChange={(e) => setCbtEvidenceAgainst(e.target.value)}
                className="bg-background border-border text-foreground text-sm h-9"
              />
            </div>
          )
        } else if (step === 3) {
          return (
            <div className="flex flex-col gap-4 py-2">
              <label className="text-sm font-medium text-foreground">
                Based on all the evidence, write a balanced, realistic alternative thought:
              </label>
              <Textarea
                placeholder="e.g. I might not get a perfect score, but studying will help me do my best. I have succeeded before when I prepared."
                value={cbtBalancedThought}
                onChange={(e) => setCbtBalancedThought(e.target.value)}
                className="bg-background border-border text-foreground min-h-[80px] text-sm"
              />
            </div>
          )
        } else if (step === 4) {
          return (
            <div className="flex flex-col gap-4 py-2">
              <label className="text-sm font-medium text-foreground">
                Re-rate the intensity of your anxiety or urge to procrastinate (1-100%):
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={cbtAnxietyAfter}
                  onChange={(e) => setCbtAnxietyAfter(Number(e.target.value))}
                  className="flex-1 accent-secondary bg-border h-2 rounded-lg"
                />
                <span className="text-sm font-bold text-foreground w-12 text-right">
                  {cbtAnxietyAfter}%
                </span>
              </div>
              {cbtAnxietyAfter < cbtAnxietyBefore && (
                <p className="text-xs text-secondary font-medium mt-1 flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  Your emotional resistance decreased by {cbtAnxietyBefore - cbtAnxietyAfter}%!
                </p>
              )}
            </div>
          )
        }
        break

      default:
        return <p>Invalid module step</p>
    }
  }

  // Determine if current step forms are valid to click next
  const isNextDisabled = () => {
    switch (moduleTitle) {
      case "5-Minute Mindfulness Reset":
        return timeLeft > 0
      case "Breaking the Avoidance Loop":
        if (step === 0) return !avoidedTask.trim()
        if (step === 1) return !avoidedEmotion
        if (step === 2) return !tinyAction.trim()
        return false
      case "Reward Yourself Right":
        if (step < 3) return quizAnswers[step] === -1
        return false
      case "Goal Setting That Works":
        if (step === 0) return !goal.trim()
        if (step === 1) return microSteps.some((s) => !s.trim())
        if (step === 2) return !goalTrigger.trim()
        return false
      case "Defeating Perfectionism":
        if (step === 0) return !perfThought.trim()
        if (step === 1) return !perfDistortion
        if (step === 2) return !perfReframe.trim()
        return false
      case "Self-Compassion Practice":
        if (step === 0) return !kindnessLetter.trim()
        return false
      case "Energy Management":
        if (step === 0) return !energyPeak
        if (step === 1) {
          return Object.keys(matchedTasks).length < 4
        }
        return false
      case "Cognitive Restructuring":
        if (step === 0) return !cbtSituation.trim() || !cbtAutomaticThought.trim()
        if (step === 1) return false
        if (step === 2) return !cbtEvidenceFor.trim() || !cbtEvidenceAgainst.trim()
        if (step === 3) return !cbtBalancedThought.trim()
        return false
      default:
        return false
    }
  }

  // Max steps per module
  const getMaxSteps = () => {
    switch (moduleTitle) {
      case "5-Minute Mindfulness Reset":
        return 1
      case "Breaking the Avoidance Loop":
        return 3
      case "Reward Yourself Right":
        return 4
      case "Goal Setting That Works":
        return 3
      case "Defeating Perfectionism":
        return 3
      case "Self-Compassion Practice":
        return 1
      case "Energy Management":
        return 2
      case "Cognitive Restructuring":
        return 5
      default:
        return 1
    }
  }

  const maxSteps = getMaxSteps()
  const progressPercent = Math.round(((step + 1) / maxSteps) * 100)

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="corner-cut max-w-md border border-primary/50 bg-card shadow-none"
      >
        <DialogHeader className="border-b border-border/70 pb-4">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rotate-45 bg-secondary box-glow-cyan" />
            <span className="font-mono text-[10px] tracking-[0.3em] text-secondary uppercase">
              Training log
            </span>
          </div>
          <DialogTitle className="mt-3 font-display text-lg font-semibold text-foreground">
            {moduleTitle}
          </DialogTitle>
          <DialogDescription className="mt-1 font-mono text-xs text-muted-foreground">
            A grounded technique to clear the block.
          </DialogDescription>
        </DialogHeader>

        {/* Step Progress bar */}
        <div className="mt-2">
          <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
            <span>Step {step + 1} of {maxSteps}</span>
            <span>{progressPercent}% Complete</span>
          </div>
          <Progress value={progressPercent} className="h-1.5 bg-border" />
        </div>

        {/* Current exercise fields */}
        <div className="py-4 min-h-[220px] flex flex-col justify-center">
          {renderModuleStepContent()}
        </div>

        {/* Bottom controls */}
        <div className="flex items-center justify-between border-t border-border pt-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (step === 0) {
                onClose()
              } else {
                setStep((s) => s - 1)
              }
            }}
            className="text-xs"
          >
            {step === 0 ? (
              <X className="mr-1 h-4 w-4" />
            ) : (
              <ChevronLeft className="mr-1 h-4 w-4" />
            )}
            {step === 0 ? "Exit" : "Back"}
          </Button>

          {step < maxSteps - 1 ? (
            <Button
              size="sm"
              onClick={() => setStep((s) => s + 1)}
              disabled={isNextDisabled()}
              className="text-xs bg-primary hover:bg-primary/95 text-primary-foreground"
            >
              Next
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={handleFinishModule}
              disabled={isNextDisabled() || loading}
              className="text-xs bg-secondary hover:bg-secondary/95 text-secondary-foreground font-semibold flex items-center gap-1"
            >
              {loading ? "Completing..." : "Complete & Claim +100 XP"}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
