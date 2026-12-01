import Link from "next/link"
import { Wordmark } from "@/components/wordmark"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-background p-4">
      {/* Blueprint grid */}
      <div className="absolute inset-0 -z-10 grid-bg" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background via-background/85 to-background" />

      <Link href="/" className="mb-8">
        <Wordmark />
      </Link>

      {children}

      <p className="mt-8 text-center font-mono text-xs text-muted-foreground">
        By continuing, you agree to our{" "}
        <Link
          href="#"
          className="text-foreground underline underline-offset-4 hover:text-primary"
        >
          Terms
        </Link>{" "}
        and{" "}
        <Link
          href="#"
          className="text-foreground underline underline-offset-4 hover:text-primary"
        >
          Privacy Policy
        </Link>
      </p>
    </div>
  )
}