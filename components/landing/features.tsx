const features = [
  {
    index: "01",
    title: "A task list with intent",
    description:
      "Add tasks with a priority, not a tag cloud. The day is filtered to what should actually be done — not everything that could be.",
  },
  {
    index: "02",
    title: "Habit analytics that matter",
    description:
      "Completion curves, a yearly heatmap, and a weekly report. No vanity charts — just the signal that tells you when you stall.",
  },
  {
    index: "03",
    title: "CBT micro-modules",
    description:
      "Short, grounded exercises like breaking the avoidance loop and cognitive restructuring. Techniques from therapy, in two minutes between tasks.",
  },
]

export function Features() {
  return (
    <section id="features" className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-14 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-end">
          <h2 className="font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Three tools,{" "}
            <span className="text-secondary text-glow-cyan">one loop.</span>
          </h2>
          <p className="text-muted-foreground lg:justify-self-end lg:pb-2 lg:max-w-sm">
            No dashboards for the sake of dashboards. Each part exists to move
            a task from &ldquo;later&rdquo; to done.
          </p>
        </div>

        <div className="divide-y divide-border/70">
          {features.map((feature) => (
            <div
              key={feature.index}
              className="group grid grid-cols-1 gap-3 py-10 lg:grid-cols-12 lg:items-baseline"
            >
              <p className="font-mono text-sm text-secondary lg:col-span-1">
                {feature.index}
              </p>
              <h3 className="font-display text-xl font-semibold text-foreground transition-colors group-hover:text-primary lg:col-span-4">
                {feature.title}
              </h3>
              <p className="text-muted-foreground lg:col-span-7 lg:max-w-xl">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}