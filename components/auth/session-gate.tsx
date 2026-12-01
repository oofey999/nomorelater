"use client"

import { useCallback, useEffect, useState } from "react"
import { Wordmark } from "@/components/wordmark"
import { ensureSession } from "@/lib/auto-session"
import { createClient } from "@/lib/supabase"

export function SessionGate({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)
  const [error, setError] = useState("")

  const open = useCallback(() => {
    setError("")
    ensureSession(createClient())
      .then(() => setReady(true))
      .catch((e: unknown) => {
        setError(
          e instanceof Error ? e.message : "Could not open the system."
        )
      })
  }, [])

  useEffect(() => {
    open()
  }, [open])

  if (ready) return <>{children}</>

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-6">
      <div className="absolute inset-0 -z-10 grid-bg" />
      <Wordmark />

      {error ? (
        <div className="flex max-w-sm flex-col items-center gap-4 text-center">
          <p className="font-mono text-xs tracking-widest text-destructive uppercase">
            Access error
          </p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <button
            onClick={open}
            className="rounded-sm border border-border px-4 py-2 font-mono text-xs tracking-widest uppercase transition-colors hover:bg-accent"
          >
            Try again
          </button>
        </div>
      ) : (
        <p className="animate-pulse font-mono text-xs tracking-[0.25em] text-muted-foreground uppercase">
          Opening the system...
        </p>
      )}
    </div>
  )
}
