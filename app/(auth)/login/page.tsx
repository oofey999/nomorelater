"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field"
import { createClient } from "@/lib/supabase"

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setIsLoading(false)
    } else {
      router.push("/dashboard")
    }
  }

  return (
    <Card className="corner-cut w-full max-w-md border-border bg-card/70 shadow-none">
      <CardHeader className="text-center">
        <p className="mb-2 font-mono text-xs tracking-[0.25em] text-secondary uppercase">
          Access // Session key
        </p>
        <CardTitle className="font-display text-2xl text-foreground">
          Welcome back
        </CardTitle>
        <CardDescription>Sign in to open your system</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
                className="rounded-sm border-border bg-background"
              />
            </Field>
            <Field>
              <div className="flex items-center justify-between">
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Link
                  href="#"
                  className="font-mono text-xs text-muted-foreground hover:text-foreground"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                required
                className="rounded-sm border-border bg-background"
              />
            </Field>
          </FieldGroup>

          {error && <p className="mt-2 text-sm text-destructive">{error}</p>}

          <Button
            type="submit"
            className="mt-6 w-full rounded-sm font-mono text-sm tracking-widest uppercase bg-primary text-primary-foreground hover:bg-primary/90"
            disabled={isLoading}
          >
            {isLoading ? "Opening..." : "Sign in"}
          </Button>
        </form>

        <p className="mt-6 text-center font-mono text-xs text-muted-foreground">
          No account yet?{" "}
          <Link
            href="/signup"
            className="font-medium text-foreground hover:text-primary"
          >
            Register
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}