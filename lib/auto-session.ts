import type { SupabaseClient } from "@supabase/supabase-js"

/**
 * Credentials for the frictionless "enter the system" session.
 * Override these with NEXT_PUBLIC_DEMO_EMAIL / NEXT_PUBLIC_DEMO_PASSWORD
 * to point at your own account instead of the shared demo one.
 */
const DEMO_EMAIL =
  process.env.NEXT_PUBLIC_DEMO_EMAIL || "player@nomorelater.app"
const DEMO_PASSWORD =
  process.env.NEXT_PUBLIC_DEMO_PASSWORD || "nomorelater-player"

let inFlight: Promise<void> | null = null

async function openSession(supabase: SupabaseClient) {
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (session) return

  const signIn = async () =>
    supabase.auth.signInWithPassword({
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
    })

  // Returning visitor: the account already exists.
  const existing = await signIn()
  if (!existing.error) return

  // First visit: create the account (email confirmation is off on this project).
  const signUp = await supabase.auth.signUp({
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
  })

  if (signUp.error) {
    // Another tab may have created it between the two calls.
    const retry = await signIn()
    if (retry.error) throw new Error(retry.error.message)
    return
  }

  if (!signUp.data.session) {
    // Signups require confirmation — one last attempt at a direct sign-in.
    const retry = await signIn()
    if (retry.error) throw new Error(retry.error.message)
  }
}

/**
 * Guarantees an authenticated Supabase session, creating the demo
 * account the first time it is needed. Safe to call from multiple
 * components: concurrent calls share a single request.
 */
export function ensureSession(supabase: SupabaseClient): Promise<void> {
  if (!inFlight) {
    inFlight = openSession(supabase).finally(() => {
      inFlight = null
    })
  }

  return inFlight
}
