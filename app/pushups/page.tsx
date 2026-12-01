import { PushupCounter } from "@/components/pushups/pushup-counter"

export default function PushupsPage() {
  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8">
        <p className="mb-2 font-mono text-xs tracking-[0.25em] text-secondary uppercase">
          Training // Physical
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
          Pushup Counter
        </h1>
        <p className="mt-2 font-mono text-sm text-muted-foreground">
          Motion-tracked reps via your webcam. Six seconds of physical
          momentum beats an hour of mental resistance.
        </p>
      </div>

      <PushupCounter target={20} />
    </div>
  )
}