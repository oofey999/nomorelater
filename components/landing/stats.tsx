"use client"

const stats = [
  {
    index: "01",
    title: "Organize wisely",
    desc: "Prioritize what matters, not what's loudest.",
  },
  {
    index: "02",
    title: "Built on CBT",
    desc: "Exercises grounded in cognitive behavioral therapy.",
  },
  {
    index: "03",
    title: "Track the loop",
    desc: "See your patterns, then break the bad ones.",
  },
]

export function Stats() {
  return (
    <section className="border-y border-border/70 bg-card/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 divide-y divide-border/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {stats.map((stat) => (
            <div key={stat.index} className="px-2 py-10 sm:px-8">
              <p className="mb-3 font-mono text-xs text-secondary">
                {stat.index}
              </p>
              <h3 className="font-display text-lg font-semibold text-foreground">
                {stat.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {stat.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}