"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field"
import { createClient } from "@/lib/supabase"

export default function SignupPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const confirmPassword = formData.get("confirmPassword") as string

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      setIsLoading(false)
      return
    }

    const { error } = await supabase.auth.signUp({ email, password })

    if (error) {
      setError(error.message)
      setIsLoading(false)
    } else {
      setSuccess(true)
    }
  }

  if (success) {
    return (
      <Card className="corner-cut w-full max-w-md border-border bg-card/70 shadow-none">
        <CardHeader className="text-center">
          <p className="mb-2 font-mono text-xs tracking-[0.25em] text-secondary uppercase">
            Awaiting verification
          </p>
          <CardTitle className="font-display text-2xl text-foreground">
            Check your email
          </CardTitle>
          <CardDescription>
            A confirmation link is on its way. Click it to activate your
            account, then log in.
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card className="corner-cut w-full max-w-md border-border bg-card/70 shadow-none">
      <CardHeader className="text-center">
        <p className="mb-2 font-mono text-xs tracking-[0.25em] text-secondary uppercase">
          Initiation // New player
        </p>
        <CardTitle className="font-display text-2xl text-foreground">
          Create your account
        </CardTitle>
        <CardDescription>Set up a system, not another to-do app</CardDescription>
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
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Create a password"
                required
                className="rounded-sm border-border bg-background"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Repeat your password"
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
            {isLoading ? "Opening..." : "Enter the system"}
          </Button>
        </form>

        <p className="mt-6 text-center font-mono text-xs text-muted-foreground">
          Already inside?{" "}
          <Link
            href="/login"
            className="font-medium text-foreground hover:text-primary"
          >
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}