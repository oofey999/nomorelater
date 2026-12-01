"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { createClient } from "@/lib/supabase"
import { Wordmark } from "@/components/wordmark"
import { ListTodo, BarChart3, Brain, Dumbbell, HeartPulse, LogOut } from "lucide-react"

const navItems = [
  { href: "/dashboard", index: "01", icon: ListTodo, label: "Tasks" },
  { href: "/analytics", index: "02", icon: BarChart3, label: "Analytics" },
  { href: "/modules", index: "03", icon: Brain, label: "Modules" },
  { href: "/pushups", index: "04", icon: Dumbbell, label: "Pushups" },
  { href: "/jump-rope", index: "05", icon: HeartPulse, label: "Jump Rope" },
]

export function DashboardSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState("")
  const [initials, setInitials] = useState("?")

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user?.email) {
        setEmail(user.email)
        setInitials(user.email[0].toUpperCase())
      }
    }
    getUser()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/signup")
  }

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-60 flex-col border-r border-border/70 bg-sidebar lg:flex">
      <div className="flex h-16 items-center border-b border-border/70 px-6">
        <Link href="/">
          <Wordmark />
        </Link>
      </div>

      <nav className="flex-1 p-4">
        <ul className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "group flex items-center gap-3 border-l-2 px-3 py-2.5 font-mono text-xs tracking-widest uppercase transition-colors",
                    isActive
                      ? "border-primary bg-sidebar-accent text-foreground"
                      : "border-transparent text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "text-[10px]",
                      isActive ? "text-secondary" : "text-border"
                    )}
                  >
                    {item.index}
                  </span>
                  <item.icon
                    className={cn(
                      "h-4 w-4",
                      isActive && "text-primary drop-shadow-[0_0_6px_rgba(124,108,255,0.7)]"
                    )}
                  />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="border-t border-border/70 p-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9 rounded-sm border border-border">
            <AvatarFallback className="rounded-sm bg-primary/10 text-primary text-sm">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono text-xs text-muted-foreground">
              {email || "Loading..."}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="flex h-8 w-8 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-destructive"
            aria-label="Log out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}