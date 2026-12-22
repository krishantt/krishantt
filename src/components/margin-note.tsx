import type { ReactNode } from "react"

export function Aside({ children }: { children: ReactNode }) {
  return (
    <aside className="margin-note not-prose">
      {children}
    </aside>
  )
}
