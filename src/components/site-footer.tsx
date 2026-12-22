import { useState } from "react"
import sections from "@/content/sections.json"
import { Link } from "react-router-dom"

import { personalInfo } from "@/lib/personal-info"

const footerLinks = [
  { label: "Email", href: `mailto:${personalInfo.basics.email}` },
  { label: "GitHub", href: "https://github.com/krishantt" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/krishtimil/" },
  { label: "Instagram", href: "https://www.instagram.com/krishtimil/" },
  { label: "Twitter", href: "https://twitter.com/krishtimill" },
  { label: "RSS", href: "/rss.xml" },
]

export function SiteFooter() {
  const [feedback, setFeedback] = useState("")
  async function copy() {
    if (!personalInfo.basics.email) return
    try {
      await navigator.clipboard.writeText(personalInfo.basics.email)
      setFeedback("Copied!")
    } catch {
      setFeedback("Select the address to copy it manually.")
    }
    window.setTimeout(() => setFeedback(""), 3000)
  }
  return (
    <footer className="shell mt-24 pb-14">
      <nav
        aria-label="Elsewhere"
        className="rule mb-14 flex flex-wrap gap-x-5 gap-y-2 pt-5 text-sm"
      >
        {Object.entries(sections)
          .filter(([path]) => path !== "/work")
          .map(([path, [label]]) => (
            <Link className="hover:underline" to={path} key={path}>
              {label}
            </Link>
          ))}
      </nav>
      <p className="voice mb-2 text-3xl">Let’s build something interesting.</p>
      <button className="link mb-9" onClick={copy} title="Copy email">
        {personalInfo.basics.email} ⧉
      </button>{" "}
      <span role="status" className="text-sm">
        {feedback}
      </span>
      <div className="rule flex flex-col gap-3 pt-6 text-[0.75rem] text-muted-foreground sm:flex-row sm:items-baseline sm:justify-between sm:text-meta">
        <p>© {new Date().getFullYear()} Krishant Timilsina · Made in Pokhara</p>
        <ul className="flex flex-wrap gap-x-3 gap-y-1 sm:gap-x-5">
          {footerLinks.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                className="transition-colors hover:text-foreground"
                {...(item.href.startsWith("http")
                  ? { target: "_blank", rel: "noreferrer" }
                  : {})}
              >
                {item.label}
              </a>
            </li>
          ))}
          <li>
            <Link
              to="/about"
              className="transition-colors hover:text-foreground"
            >
              Résumé
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  )
}
