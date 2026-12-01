export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`font-mono text-base font-medium tracking-[0.18em] text-foreground uppercase ${className}`}
    >
      NoMoLater
    </span>
  )
}