"use client"

const steps = [
  {
    step: "STEP 01",
    title: "Dump your tasks",
    description:
      "Write everything down. Don't organize upfront — the system sorts it for you.",
  },
  {
    step: "STEP 02",
    title: "Work the list",
    description:
      "Complete tasks, and the analytics start reading your real patterns: when you stall, what you avoid, where you win.",
  },
  {
    step: "STEP 03",
    title: "Train the loop",
    description:
      "Run the CBT modules when you feel stuck. In a few minutes, clear the emotional block that keeps you deferring.",
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-y border-border/70 bg-card/40 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-14 max-w-xl">
          <p className="mb-3 font-mono text-xs tracking-[0.25em] text-secondary uppercase">
            How it works
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            A daily loop, not a miracle fix.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
          {steps.map((step) => (
            <div key={step.step} className="border-t border-border/70 pt-8">
              <span className="mb-5 block h-2 w-2 rotate-45 bg-secondary box-glow-cyan" />
              <p className="mb-3 font-mono text-xs tracking-widest text-muted-foreground">
                {step.step}
              </p>
              <h3 className="mb-3 font-display text-xl font-semibold text-foreground">
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}