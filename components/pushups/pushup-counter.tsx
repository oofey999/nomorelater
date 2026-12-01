"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import {
  FilesetResolver,
  PoseLandmarker,
} from "@mediapipe/tasks-vision"
import type { NormalizedLandmark } from "@mediapipe/tasks-vision"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { LevelUpModal } from "@/components/dashboard/level-up-modal"
import { createClient } from "@/lib/supabase"
import { awardXP, getLevelTitle } from "@/lib/xp"
import {
  Camera,
  CameraOff,
  RefreshCcw,
  Play,
  Square,
  Dumbbell,
  CheckCircle2,
  MousePointerClick,
} from "lucide-react"

// Local copies — no external model host required
const WASM_PATH = "/mediapipe-wasm"
const MODEL_PATH = "/models/pose_landmarker_lite.task"

const PUSHUPS_XP = 30 // matches "medium" task priority

// MediaPipe Pose landmark indices used for counting
const L_SHOULDER = 11
const R_SHOULDER = 12
const L_HIP = 23
const R_HIP = 24
const L_WRIST = 15
const R_WRIST = 16

interface DailyTask {
  id: number
  title: string
  priority: string
  duration: string
  completed: boolean
}

interface PushupCounterProps {
  target?: number
}

type Status =
  | "idle" // camera not started
  | "starting-camera"
  | "loading-model"
  | "running"
  | "manual" // manual tap counting (no AI)
  | "error"

type CamError = {
  kind: "camera" | "model" | "other"
  message: string
}

function dateKey(): string {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

const noPoints = { shoulderY: 0, hipY: 0, wristY: 0, confidence: 0 }

export function PushupCounter({ target = 20 }: PushupCounterProps) {
  const [status, setStatus] = useState<Status>("idle")
  const [camError, setCamError] = useState<CamError | null>(null)
  const [count, setCount] = useState(0)
  const [phase, setPhase] = useState<"UP" | "DOWN" | "—">("—")
  const [confidence, setConfidence] = useState(0)
  const [task, setTask] = useState<DailyTask | null>(null)
  const [levelUpData, setLevelUpData] = useState<{
    level: number
    title: string
  } | null>(null)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const landmarkerRef = useRef<PoseLandmarker | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const phaseRef = useRef<"up" | "down">("up")
  const lastRepAtRef = useRef(0)
  const countRef = useRef(0)
  const taskEnsuredRef = useRef(false)
  const taskRef = useRef<DailyTask | null>(null)

  // Stable Supabase client (avoid identity changes on every render)
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null)
  if (!supabaseRef.current) supabaseRef.current = createClient()
  const supabase = supabaseRef.current

  // ─── Restore today's progress from localStorage ───────────────────────────
  useEffect(() => {
    try {
      const stored = localStorage.getItem(`nomolater-pushups-${dateKey()}`)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (typeof parsed.count === "number") {
          countRef.current = parsed.count
          setCount(parsed.count)
        }
      }
    } catch {
      // ignore
    }
  }, [])

  // ─── Ensure today's daily pushup task exists ──────────────────────────────
  const ensureDailyTask = useCallback(async () => {
    if (taskEnsuredRef.current) return
    taskEnsuredRef.current = true

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const start = new Date()
    start.setHours(0, 0, 0, 0)

    const { data } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user.id)
      .ilike("title", "%pushup%")
      .gte("created_at", start.toISOString())
      .order("created_at", { ascending: false })

    const existing = Array.isArray(data) && data.length > 0 ? data[0] : null

    let currentTask: DailyTask
    if (existing) {
      currentTask = existing as DailyTask
      if (currentTask.completed) {
        countRef.current = target
        setCount(target)
      }
    } else {
      const { data: inserted, error: insertError } = await supabase
        .from("tasks")
        .insert({
          title: `Daily Pushups (${target})`,
          priority: "medium",
          duration: `${target}m`,
          completed: false,
          user_id: user.id,
        })
        .select()
        .single()

      if (insertError) {
        console.error("Failed to create daily pushup task:", insertError)
        return
      }
      currentTask = inserted as DailyTask
    }

    taskRef.current = currentTask
    setTask(currentTask)
  }, [supabase, target])

  useEffect(() => {
    ensureDailyTask()
  }, [ensureDailyTask])

  // ─── Complete today's task + award XP ─────────────────────────────────────
  const completeDailyTask = useCallback(async () => {
    const current = taskRef.current
    if (!current || current.completed) return

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const result = await awardXP(supabase, user.id, PUSHUPS_XP)

    await supabase
      .from("tasks")
      .update({ completed: true })
      .eq("id", current.id)

    const updated = { ...current, completed: true }
    taskRef.current = updated
    setTask(updated)

    if (result.leveledUp) {
      setLevelUpData({
        level: result.newLevel,
        title: getLevelTitle(result.newLevel),
      })
    }
  }, [supabase])

  const completeDailyTaskRef = useRef(completeDailyTask)
  useEffect(() => {
    completeDailyTaskRef.current = completeDailyTask
  }, [completeDailyTask])

  // ─── Persist a completed rep ──────────────────────────────────────────────
  const registerRep = useCallback(
    (next: number) => {
      countRef.current = next
      setCount(next)
      try {
        localStorage.setItem(
          `nomolater-pushups-${dateKey()}`,
          JSON.stringify({ count: next })
        )
      } catch {
        // ignore
      }
      if (next >= target) {
        void completeDailyTaskRef.current()
      }
    },
    [target]
  )

  // ─── Manual rep (no camera / AI) ──────────────────────────────────────────
  const addManualRep = useCallback(() => {
    registerRep(countRef.current + 1)
  }, [registerRep])

  // ─── Stop camera + detection ──────────────────────────────────────────────
  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    const video = videoRef.current
    if (video) video.srcObject = null
    setStatus("idle")
  }, [])

  const reset = useCallback(() => {
    countRef.current = 0
    setCount(0)
    setPhase("—")
    try {
      localStorage.removeItem(`nomolater-pushups-${dateKey()}`)
    } catch {
      // ignore
    }
  }, [])

  const useManualMode = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    const video = videoRef.current
    if (video) video.srcObject = null
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    setCamError(null)
    setPhase("—")
    setStatus("manual")
  }, [])

  // ─── Initialize the PoseLandmarker (GPU, CPU fallback) ────────────────────
  const initLandmarker = useCallback(async (delegate: "GPU" | "CPU") => {
    const fileset = await FilesetResolver.forVisionTasks(WASM_PATH)
    return PoseLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: MODEL_PATH, delegate },
      runningMode: "VIDEO",
      numPoses: 1,
      minPoseDetectionConfidence: 0.4,
      minPosePresenceConfidence: 0.4,
      minTrackingConfidence: 0.4,
    })
  }, [])

  // ─── Start camera + load pose model ───────────────────────────────────────
  const start = useCallback(async () => {
    setCamError(null)

    // 1. Acquire the camera first
    setStatus("starting-camera")
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: false,
      })
    } catch (err) {
      console.error("Camera error:", err)
      setStatus("error")
      let message = "Could not access the webcam."
      if (err instanceof DOMException) {
        if (err.name === "NotAllowedError") {
          message =
            "Camera permission denied. Allow camera access in your browser and try again."
        } else if (err.name === "NotFoundError") {
          message = "No webcam detected on this device."
        } else if (err.name === "NotReadableError") {
          message = "Your webcam is busy in another application."
        }
      }
      setCamError({ kind: "camera", message })
      return
    }

    streamRef.current = stream
    const video = videoRef.current
    if (video) {
      video.srcObject = stream
      await video.play().catch(() => undefined)
    }

    // 2. Load the pose model (local files, GPU delegate with CPU fallback)
    setStatus("loading-model")
    try {
      if (!landmarkerRef.current) {
        try {
          landmarkerRef.current = await initLandmarker("GPU")
        } catch {
          landmarkerRef.current = await initLandmarker("CPU")
        }
      }
      setStatus("running")
    } catch (err) {
      console.error("Pose model load failed:", err)
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
      if (video) video.srcObject = null
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      setStatus("error")
      setCamError({
        kind: "model",
        message:
          "The pose tracker could not be initialized in this browser. Manual counting is available instead.",
      })
    }
  }, [initLandmarker])

  // ─── Draw pose skeleton on canvas ─────────────────────────────────────────
  const drawSkeleton = (
    canvas: HTMLCanvasElement,
    video: HTMLVideoElement,
    landmarks: NormalizedLandmark[] | null
  ) => {
    const ctx = canvas.getContext("2d")
    if (!ctx) return noPoints

    const vw = video.videoWidth || 640
    const vh = video.videoHeight || 480
    canvas.width = vw
    canvas.height = vh
    const scale = Math.min(canvas.clientWidth / vw, canvas.clientHeight / vh)
    ctx.save()
    ctx.scale(scale, scale)
    ctx.clearRect(0, 0, vw, vh)

    if (!landmarks || landmarks.length === 0) {
      ctx.restore()
      return noPoints
    }

    const toPixel = (i: number) =>
      ({ x: landmarks[i].x * vw, y: landmarks[i].y * vh }) as const

    const connections = PoseLandmarker.POSE_CONNECTIONS

    ctx.lineWidth = 3
    ctx.strokeStyle = "rgba(77, 225, 255, 0.85)"
    ctx.shadowColor = "rgba(77, 225, 255, 0.9)"
    ctx.shadowBlur = 8
    for (const conn of connections) {
      const a = toPixel(conn.start)
      const b = toPixel(conn.end)
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.stroke()
    }

    for (let i = 0; i < landmarks.length; i++) {
      const lm = landmarks[i]
      if (lm.visibility !== undefined && lm.visibility < 0.3) continue
      const p = toPixel(i)
      ctx.beginPath()
      ctx.fillStyle = "rgba(124, 108, 255, 0.9)"
      ctx.shadowColor = "rgba(124, 108, 255, 1)"
      ctx.shadowBlur = 10
      ctx.arc(p.x, p.y, 5, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.restore()

    return {
      shoulderY: (toPixel(L_SHOULDER).y + toPixel(R_SHOULDER).y) / 2,
      hipY: (toPixel(L_HIP).y + toPixel(R_HIP).y) / 2,
      wristY: (toPixel(L_WRIST).y + toPixel(R_WRIST).y) / 2,
      confidence: 0,
    }
  }

  // ─── Detection loop ───────────────────────────────────────────────────────
  useEffect(() => {
    if (status !== "running") return

    const tick = async () => {
      const video = videoRef.current
      const landmarker = landmarkerRef.current
      const canvas = canvasRef.current
      if (!video || !landmarker || !canvas || video.readyState < 2) return

      try {
        const result = landmarker.detectForVideo(video, performance.now())
        const landmarks =
          result.landmarks && result.landmarks.length > 0
            ? result.landmarks[0]
            : null

        const pts = drawSkeleton(canvas, video, landmarks)

        if (
          !landmarks ||
          landmarks.length === 0 ||
          pts.shoulderY === 0 ||
          pts.hipY === 0 ||
          pts.wristY === 0
        ) {
          setConfidence(0)
          return
        }

        // Visibility gate: enough of the body must be visible
        const vis = [L_SHOULDER, R_SHOULDER, L_HIP, R_HIP, L_WRIST, R_WRIST]
        const visAvg =
          vis.reduce((acc, i) => acc + (landmarks[i].visibility ?? 0), 0) /
          vis.length
        if (visAvg < 0.4) {
          setConfidence(0)
          return
        }
        setConfidence(Math.round(visAvg * 100))

        // Vertical distance shoulder→wrist normalized by torso length
        const torso = Math.max(1e-6, Math.abs(pts.hipY - pts.shoulderY))
        const ratio = Math.abs(pts.shoulderY - pts.wristY) / torso

        const now = Date.now()

        if (ratio > 0.45) {
          if (
            phaseRef.current === "down" &&
            now - lastRepAtRef.current > 600
          ) {
            phaseRef.current = "up"
            lastRepAtRef.current = now
            registerRep(countRef.current + 1)
          } else {
            phaseRef.current = "up"
          }
          setPhase("UP")
        } else if (ratio < 0.28 && phaseRef.current === "up") {
          phaseRef.current = "down"
          setPhase("DOWN")
        }
      } catch (err) {
        console.error("Pose detection error:", err)
      }
    }

    intervalRef.current = setInterval(tick, 100)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [status, registerRep])

  // Stop everything on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop())
      }
      landmarkerRef.current?.close()
    }
  }, [])

  const goalReached = task?.completed ?? false

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Camera / main panel */}
      <div className="col-span-2">
        <div className="corner-cut relative border border-border/70 bg-card/60 p-4">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rotate-45 bg-secondary box-glow-cyan" />
              <p className="font-mono text-xs tracking-[0.25em] text-secondary uppercase">
                {status === "manual" ? "Manual mode" : "Live feed // Pose AI"}
              </p>
            </div>
            {status === "running" && (
              <span className="flex items-center gap-2 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#4DE1FF]" />
                Tracking
              </span>
            )}
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-border/70 bg-black">
            {status !== "manual" && (
              <>
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="absolute inset-0 h-full w-full -scale-x-100 object-cover"
                />
                <canvas
                  ref={canvasRef}
                  className="absolute inset-0 h-full w-full -scale-x-100"
                />
              </>
            )}

            {status !== "running" && status !== "manual" && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-background/85 p-6 text-center">
                {status === "error" ? (
                  <>
                    <CameraOff className="h-10 w-10 text-destructive" />
                    <p className="max-w-sm font-mono text-xs leading-relaxed text-muted-foreground">
                      {camError?.message}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <Button
                        onClick={start}
                        className="rounded-sm font-mono text-xs tracking-widest uppercase"
                      >
                        Retry
                      </Button>
                      {camError?.kind !== "camera" && (
                        <Button
                          onClick={useManualMode}
                          variant="outline"
                          className="rounded-sm font-mono text-xs tracking-widest uppercase"
                        >
                          <MousePointerClick className="mr-2 h-4 w-4" />
                          Manual mode
                        </Button>
                      )}
                    </div>
                  </>
                ) : status === "starting-camera" ? (
                  <>
                    <div className="h-10 w-10 animate-spin rounded-full border-2 border-secondary border-t-transparent" />
                    <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
                      Starting camera...
                    </p>
                  </>
                ) : status === "loading-model" ? (
                  <>
                    <div className="h-10 w-10 animate-spin rounded-full border-2 border-secondary border-t-transparent" />
                    <p className="max-w-sm font-mono text-xs leading-relaxed text-muted-foreground uppercase">
                      Loading pose tracker...
                    </p>
                  </>
                ) : (
                  <>
                    <Camera className="h-10 w-10 text-secondary" />
                    <p className="max-w-sm font-mono text-xs leading-relaxed text-muted-foreground">
                      Camera feed is off. Position your full body in frame and
                      start tracking. First run initializes the pose AI (runs
                      locally — no uploads).
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <Button
                        onClick={start}
                        className="rounded-sm font-mono text-xs tracking-widest uppercase bg-primary text-primary-foreground hover:bg-primary/90"
                      >
                        <Play className="mr-2 h-4 w-4" />
                        Start tracking
                      </Button>
                      <Button
                        onClick={useManualMode}
                        variant="outline"
                        className="rounded-sm font-mono text-xs tracking-widest uppercase"
                      >
                        Manual mode
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}

            {status === "manual" && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 bg-background/85 p-6 text-center">
                <MousePointerClick className="h-10 w-10 text-secondary" />
                <p className="max-w-sm font-mono text-xs leading-relaxed text-muted-foreground">
                  No camera or AI needed. Tap the button for each pushup you
                  complete.
                </p>
                <Button
                  onClick={addManualRep}
                  className="rounded-sm px-10 py-6 font-display text-xl font-semibold uppercase bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  +1 Rep
                </Button>
                <Button
                  onClick={start}
                  variant="ghost"
                  className="rounded-sm font-mono text-xs tracking-widest uppercase"
                >
                  <Camera className="mr-2 h-4 w-4" />
                  Use camera instead
                </Button>
              </div>
            )}

            {goalReached && (status === "running" || status === "manual") && (
              <div className="absolute right-3 top-3 z-10 flex items-center gap-2 rounded-sm border border-secondary/60 bg-background/80 px-3 py-1.5">
                <CheckCircle2 className="h-4 w-4 text-secondary" />
                <span className="font-mono text-[10px] tracking-widest text-secondary uppercase">
                  Goal complete
                </span>
              </div>
            )}
          </div>

          {/* Controls + stats */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {status === "manual" ? (
                <>
                  <Button
                    onClick={addManualRep}
                    size="sm"
                    className="rounded-sm font-mono text-xs tracking-widest uppercase"
                  >
                    +1 Rep
                  </Button>
                  <Button
                    onClick={start}
                    size="sm"
                    variant="outline"
                    className="rounded-sm font-mono text-xs tracking-widest uppercase"
                  >
                    <Camera className="mr-2 h-4 w-4" />
                    Camera
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    onClick={start}
                    disabled={status === "running"}
                    size="sm"
                    className="rounded-sm font-mono text-xs tracking-widest uppercase"
                  >
                    <Play className="mr-2 h-4 w-4" />
                    Start
                  </Button>
                  <Button
                    onClick={stop}
                    disabled={status !== "running"}
                    size="sm"
                    variant="outline"
                    className="rounded-sm font-mono text-xs tracking-widest uppercase"
                  >
                    <Square className="mr-2 h-4 w-4" />
                    Stop
                  </Button>
                </>
              )}
              <Button
                onClick={reset}
                size="sm"
                variant="ghost"
                className="rounded-sm font-mono text-xs tracking-widest uppercase"
              >
                <RefreshCcw className="mr-2 h-4 w-4" />
                Reset
              </Button>
            </div>

            <div className="flex items-center gap-4 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
              {status === "manual" ? (
                <span>Mode: Manual</span>
              ) : (
                <>
                  <span>
                    Phase:{" "}
                    <span
                      className={
                        phase === "DOWN" ? "text-primary" : "text-secondary"
                      }
                    >
                      {phase}
                    </span>
                  </span>
                  <span>
                    Confidence:{" "}
                    <span className={confidence > 50 ? "text-secondary" : ""}>
                      {confidence}%
                    </span>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Side panel */}
      <div className="flex flex-col gap-6">
        {/* Count */}
        <div className="corner-cut border border-primary/50 bg-card/60 p-6 text-center">
          <p className="font-mono text-[10px] tracking-[0.25em] text-secondary uppercase">
            Reps
          </p>
          <p className="mt-2 font-display text-7xl font-bold text-primary text-glow">
            {count}
          </p>
          <p className="mt-1 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
            / {target} target
          </p>
          <div className="mt-4">
            <Progress
              value={Math.min(100, (count / target) * 100)}
              className="h-1.5 bg-border"
            />
          </div>
        </div>

        {/* Daily task */}
        <div className="corner-cut border border-border/70 bg-card/60 p-6">
          <div className="mb-4 flex items-center gap-2">
            <Dumbbell className="h-4 w-4 text-secondary" />
            <p className="font-mono text-xs tracking-[0.25em] text-secondary uppercase">
              Daily task
            </p>
          </div>

          {task ? (
            <div>
              <p className="text-sm font-medium text-foreground">
                {task.title}
              </p>
              <div className="mt-3 flex items-center justify-between">
                <span className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
                  {task.completed ? "Completed" : "Incomplete"}
                </span>
                <span className="font-mono text-[10px] tracking-widest text-secondary uppercase">
                  +{PUSHUPS_XP} XP
                </span>
              </div>
            </div>
          ) : (
            <p className="font-mono text-xs text-muted-foreground">
              Loading today&apos;s task...
            </p>
          )}
        </div>

        {/* How it works */}
        <div className="corner-cut border border-border/70 bg-card/60 p-6">
          <p className="mb-3 font-mono text-[10px] tracking-[0.25em] text-muted-foreground uppercase">
            How to
          </p>
          <ol className="flex flex-col gap-2 font-mono text-[11px] leading-relaxed text-muted-foreground">
            <li>01 · Face the camera with your full body in frame.</li>
            <li>02 · Start tracking, then get into a plank position.</li>
            <li>03 · Keep your body straight. Drop to ~90° and push back up.</li>
            <li>
              04 · Each full rep adds to the count. Hit {target} to clear the
              task.
            </li>
            <li>
              05 · No camera or the tracker won&apos;t start? Use manual mode —
              it counts toward the same task.
            </li>
          </ol>
        </div>
      </div>

      {levelUpData && (
        <LevelUpModal
          level={levelUpData.level}
          onDismiss={() => setLevelUpData(null)}
        />
      )}
    </div>
  )
}