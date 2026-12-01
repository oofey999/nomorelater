"use client"

import Link from "next/link"
import { useState } from "react"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Wordmark } from "@/components/wordmark"

const navLinks = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "System" },
  { href: "#testimonials", label: "Signal" },
]

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0">
          <Wordmark />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-mono text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Button
            variant="ghost"
            asChild
            className="font-mono text-xs tracking-widest uppercase"
          >
            <Link href="/login">Log in</Link>
          </Button>
          <Button
            asChild
            className="rounded-sm font-mono text-xs tracking-widest uppercase box-glow"
          >
            <Link href="/signup">Enter the system</Link>
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="flex h-10 w-10 items-center justify-center text-foreground md:hidden"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle menu"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="border-t border-border/70 bg-background md:hidden">
          <div className="flex flex-col gap-2 p-4">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-sm px-4 py-2 font-mono text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:bg-accent hover:text-foreground"
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <div className="mt-4 flex flex-col gap-2">
              <Button
                variant="ghost"
                asChild
                className="font-mono text-xs tracking-widest uppercase"
              >
                <Link href="/login">Log in</Link>
              </Button>
              <Button
                asChild
                className="font-mono text-xs tracking-widest uppercase"
              >
                <Link href="/signup">Enter the system</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}