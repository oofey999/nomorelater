"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-36 pb-24">
      {/* Blueprint grid */}
      <div className="absolute inset-0 -z-10 grid-bg" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background via-background/80 to-background" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          {/* Eyebrow */}
          <div className="mb-8 inline-flex items-center gap-3 font-mono text-xs tracking-[0.25em] text-muted-foreground uppercase">
            <span className="h-1.5 w-1.5 rotate-45 bg-secondary box-glow-cyan" />
            System // Initialization
            <span className="h-1.5 w-1.5 rotate-45 bg-secondary box-glow-cyan" />
          </div>

          {/* Headline */}
          <h1 className="mb-6 font-display text-5xl font-bold tracking-tight text-balance sm:text-6xl md:text-7xl">
            Stop procrastinating.{" "}
            <span className="text-primary text-glow">For real this time.</span>
          </h1>

          {/* Subheadline */}
          <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Procrastination is an emotions problem, not a time problem.
            NoMoLater gives you the task list, the analytics, and the CBT
            exercises to actually close the loop.
          </p>

          {/* CTAs */}
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              size="lg"
              asChild
              className="group h-12 rounded-sm px-8 font-mono text-sm tracking-widest uppercase bg-primary text-primary-foreground hover:bg-primary/90 box-glow"
            >
              <Link href="/dashboard">
                Enter the system
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="h-12 rounded-sm px-8 font-mono text-sm tracking-widest uppercase border-border bg-transparent hover:bg-accent"
            >
              <a href="#how-it-works">How it works</a>
            </Button>
          </div>

          {/* Core values */}
          <div className="mt-16 flex flex-col items-center justify-center gap-3 font-mono text-xs tracking-widest text-muted-foreground uppercase sm:flex-row sm:gap-0">
            <span className="px-4">01 / Science-based</span>
            <span className="hidden h-3 w-px bg-border sm:block" />
            <span className="px-4">02 / Private by design</span>
            <span className="hidden h-3 w-px bg-border sm:block" />
            <span className="px-4">03 / Syncs everywhere</span>
          </div>
        </div>
      </div>
    </section>
  )
}