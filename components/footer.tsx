import Link from "next/link"
import { Wordmark } from "@/components/wordmark"

const footerLinks = {
  product: [
    { label: "Features", href: "#features" },
    { label: "The System", href: "#how-it-works" },
    { label: "Analytics", href: "#" },
  ],
  company: [
    { label: "About", href: "#" },
    { label: "Blog", href: "#" },
    { label: "Contact", href: "#" },
  ],
  legal: [
    { label: "Privacy", href: "#" },
    { label: "Terms", href: "#" },
    { label: "Cookies", href: "#" },
  ],
}

export function Footer() {
  return (
    <footer className="border-t border-border/70 bg-background">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          {/* Brand */}
          <div className="col-span-2">
            <Wordmark className="mb-4 block" />
            <p className="mb-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Procrastination is an emotion problem, not a time management
              problem. This is the system that treats it as one.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="mb-4 font-mono text-xs tracking-widest text-foreground uppercase">
              Product
            </h3>
            <ul className="flex flex-col gap-3">
              {footerLinks.product.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-mono text-xs tracking-widest text-foreground uppercase">
              Company
            </h3>
            <ul className="flex flex-col gap-3">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-mono text-xs tracking-widest text-foreground uppercase">
              Legal
            </h3>
            <ul className="flex flex-col gap-3">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border/70 pt-6 sm:flex-row">
          <p className="font-mono text-xs text-muted-foreground">
            SYSTEM // VERSION 0.1
          </p>
          <p className="text-center font-mono text-xs text-muted-foreground">
            © {new Date().getFullYear()} NoMoLater. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}