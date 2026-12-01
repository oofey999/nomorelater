const testimonials = [
  {
    name: "Sarah Chen",
    role: "CS student",
    content:
      "I used to submit things at 11:59 PM. The avoidance module didn't magically fix me, but it made the feeling nameable — and nameable is beatable.",
  },
  {
    name: "Marcus Johnson",
    role: "Marketing manager",
    content:
      "The analytics told me I'm sharp in the morning and useless at 3 PM. I stopped fighting it and just scheduled the hard work accordingly.",
  },
  {
    name: "Emily Rodriguez",
    role: "Freelance designer",
    content:
      "Working from home, I had no external structure. This gives me a loop without feeling like a cage. It's the first to-do app that stuck.",
  },
]

export function Testimonials() {
  return (
    <section id="testimonials" className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-14 max-w-xl">
          <p className="mb-3 font-mono text-xs tracking-[0.25em] text-secondary uppercase">
            Signal
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            People who stopped deferring.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <blockquote
              key={testimonial.name}
              className="flex flex-col justify-between border-t-2 border-primary/70 bg-card/50 p-6"
            >
              <p className="mb-8 text-sm leading-relaxed text-foreground">
                {testimonial.content}
              </p>
              <footer>
                <p className="font-medium text-foreground">
                  {testimonial.name}
                </p>
                <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
                  {testimonial.role}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  )
}