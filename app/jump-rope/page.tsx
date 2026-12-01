import { JumpRopeCounter } from "@/components/jump-rope/jump-rope-counter"

export default function JumpRopePage() {
  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8">
        <p className="mb-2 font-mono text-xs tracking-[0.25em] text-secondary uppercase">
          Training // Physical
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
          Jump Rope Counter
        </h1>
        <p className="mt-2 font-mono text-sm text-muted-foreground">
          Motion-tracked jumps via your webcam. Two minutes of skipping resets
          an hour of desk.
        </p>
      </div>

      <JumpRopeCounter target={100} />
    </div>
  )
}