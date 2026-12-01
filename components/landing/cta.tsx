"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export function CTA() {
  return (
    <section className="relative overflow-hidden py-28">
      <div className="absolute inset-0 -z-10 grid-bg" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background to-background/70" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl text-center">
          <p className="mb-4 font-mono text-xs tracking-[0.25em] text-secondary uppercase">
            // Ready player one
          </p>
          <h2 className="mb-5 font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl">
            Enter the system.
          </h2>
          <p className="mb-9 text-muted-foreground">
            The uncomfortable feeling isn&apos;t going anywhere. The difference
            is having a loop that moves anyway.
          </p>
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
          <p className="mt-4 font-mono text-xs text-muted-foreground">
            No credit card. Free while it&apos;s free.
          </p>
        </div>
      </div>
    </section>
  )
}