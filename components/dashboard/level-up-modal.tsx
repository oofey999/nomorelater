"use client"

import { useEffect } from "react"
import { getLevelTitle } from "@/lib/xp"

interface LevelUpModalProps {
  level: number
  onDismiss: () => void
}

// ─── Soft two-note chime ──────────────────────────────────────────────────
function playChime() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    const notes = [523.25, 783.99] // C5 G5

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.type = "sine"
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.15)

      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.15)
      gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + i * 0.15 + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.15 + 0.6)

      osc.start(ctx.currentTime + i * 0.15)
      osc.stop(ctx.currentTime + i * 0.15 + 0.65)
    })
  } catch {
    // AudioContext unavailable — silent fallback
  }
}

export function LevelUpModal({ level, onDismiss }: LevelUpModalProps) {
  const title = getLevelTitle(level)

  useEffect(() => {
    playChime()
    const timer = setTimeout(onDismiss, 4000)
    return () => clearTimeout(timer)
  }, [onDismiss])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px]"
      onClick={onDismiss}
    >
      <div
        className="corner-cut relative mx-4 w-full max-w-sm border border-primary/60 bg-card p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-center gap-2">
          <span className="h-2 w-2 rotate-45 bg-secondary box-glow-cyan" />
          <p className="font-mono text-xs tracking-[0.3em] text-secondary uppercase">
            Level up
          </p>
        </div>

        <p className="font-display text-6xl font-bold text-primary text-glow">
          {level}
        </p>

        <p className="mt-3 font-display text-xl font-semibold text-foreground">
          {title}
        </p>

        <p className="mt-1 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
          New rank acquired
        </p>

        <p className="mt-8 font-mono text-[10px] text-muted-foreground">
          Tap anywhere or wait to continue
        </p>
      </div>
    </div>
  )
}