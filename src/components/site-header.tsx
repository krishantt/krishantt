import { useState } from "react"
import { Link, useLocation } from "react-router-dom"

import { MachhapuchhreRidge } from "@/components/machhapuchhre-ridge"
import { useTheme } from "@/components/theme-provider"

const navLinks = [
  { label: "Writing", href: "/blog" },
  { label: "Side projects", href: "/work" },
  { label: "About", href: "/about" },
]

function ThemeToggle() {
  const { setTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={() =>
        setTheme(
          document.documentElement.classList.contains("dark") ? "light" : "dark"
        )
      }
      className="text-muted-foreground transition-colors hover:text-foreground"
      aria-label="Toggle light and dark theme"
      title="Toggle light and dark theme"
    >
      {/* The <html> class is set before paint, so CSS picks the icon on the server-rendered page too. */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="hidden size-[1.05rem] translate-y-[0.1rem] dark:block"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
      </svg>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="size-[1.05rem] translate-y-[0.1rem] dark:hidden"
        aria-hidden="true"
      >
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
      </svg>
    </button>
  )
}

export function SiteHeader() {
  const [nepali, setNepali] = useState(false)
  const { pathname } = useLocation()

  return (
    <header className="w-full">
      <div className="shell flex flex-wrap items-baseline justify-between gap-x-3 gap-y-2 pt-6 pb-4 sm:pt-9">
        <Link
          to="/"
          onClick={(e) => {
            if (pathname === "/" && !e.metaKey && !e.ctrlKey) {
              e.preventDefault()
              setNepali(!nepali)
            }
          }}
          className="voice text-[1.0625rem] leading-none tracking-tight"
        >
          {nepali ? "कृशान्त तिमिल्सिना" : "Krishant Timilsina"}
        </Link>
        <nav
          aria-label="Primary"
          className="flex items-baseline gap-3 text-meta sm:gap-6"
        >
          {navLinks.map((item) => {
            const isCurrent = pathname.startsWith(item.href)

            return (
              <Link
                key={item.href}
                to={item.href}
                aria-current={isCurrent ? "page" : undefined}
                className={
                  isCurrent
                    ? "text-foreground underline decoration-border decoration-1 underline-offset-[0.35em]"
                    : "text-muted-foreground transition-colors hover:text-foreground"
                }
              >
                {item.label}
              </Link>
            )
          })}
          <button
            className="cursor-pointer text-muted-foreground"
            aria-label="Search site"
            onClick={() => window.dispatchEvent(new Event("search-site"))}
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
          </button>
          <ThemeToggle />
        </nav>
      </div>

      <MachhapuchhreRidge />
    </header>
  )
}
