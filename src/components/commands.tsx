import { useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import sections from "@/content/sections.json"
import { getAllPosts } from "@/lib/blog"

const destinations = [
  ["/", "Home"],
  ["/about", "About"],
  ["/blog", "Writing"],
  ...Object.entries(sections).map(([path, [title]]) => [path, title]),
  ...getAllPosts().map((post) => ["/blog/" + post.slug, post.title]),
]

export function Commands() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [terminal, setTerminal] = useState(false)
  const [active, setActive] = useState(0)
  const [query, setQuery] = useState("")
  const [output, setOutput] = useState("")
  const navigate = useNavigate()
  useEffect(() => {
    function open(shell = false) {
      setActive(0)
      setTerminal(shell)
      setQuery("")
      setOutput("")
      dialog.current?.showModal()
      dialog.current?.querySelector("input")?.focus()
    }
    function search() {
      open()
    }
    function key(e: KeyboardEvent) {
      if (
        e.key === "~" &&
        !(
          e.target instanceof HTMLElement &&
          e.target.closest("input,textarea,[contenteditable]")
        )
      ) {
        e.preventDefault()
        open(true)
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        open()
      }
    }
    window.addEventListener("keydown", key)
    window.addEventListener("search-site", search)
    return () => {
      window.removeEventListener("keydown", key)
      window.removeEventListener("search-site", search)
    }
  }, [])
  const q = query.trim().toLowerCase()
  const results = destinations.filter((item) =>
    item.join(" ").toLowerCase().includes(q)
  )
  function submit() {
    const path = terminal
      ? destinations.find(
          ([path]) => path === "/" + q.replace(/^cd +/, "").replace(/^\//, "")
        )?.[0]
      : results[active]?.[0]
    if (path) {
      dialog.current?.close()
      navigate(path)
      return
    }
    if (terminal) {
      setOutput(
        q === "ls"
          ? destinations.map(([p]) => p).join("  ")
          : q === "whoami"
            ? "Krishant Timilsina · Pokhara, Nepal"
            : "Try ls, whoami or cd work"
      )
      setQuery("")
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-label={terminal ? "Site terminal" : "Find a page"}
      className="m-auto w-[min(92vw,32rem)] rounded-xl bg-background p-5 text-foreground shadow-xl backdrop:bg-black/40"
    >
      <form
        className="flex items-center gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        {terminal && <span>$</span>}
        <input
          aria-label={terminal ? "Command" : "Search"}
          placeholder={
            terminal ? "Try ls, whoami or cd work" : "Search pages and essays…"
          }
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
            dialog.current?.querySelector("[role=listbox]")?.scrollTo(0, 0)
          }}
          role={terminal ? undefined : "combobox"}
          aria-expanded={terminal ? undefined : true}
          aria-controls={terminal ? undefined : "matches"}
          aria-activedescendant={
            !terminal && results.length ? "match-" + active : undefined
          }
          onKeyDown={(e) => {
            if (
              terminal ||
              !results.length ||
              !["ArrowDown", "ArrowUp"].includes(e.key)
            )
              return
            e.preventDefault()
            const next =
              (active + results.length + (e.key === "ArrowDown" ? 1 : -1)) %
              results.length
            setActive(next)
            document
              .getElementById("match-" + next)
              ?.scrollIntoView({ block: "nearest" })
          }}
          className="min-w-0 flex-1 p-2"
        />
        <button
          type="button"
          className="link text-sm"
          onClick={() => dialog.current?.close()}
        >
          Close
        </button>
      </form>
      {terminal ? (
        <p className="mt-4 font-mono text-sm break-words">{output}</p>
      ) : (
        <div
          role="listbox"
          aria-label="Pages"
          id="matches"
          className="mt-3 max-h-[50vh] overflow-auto"
        >
          {results.map(([path, title], i) => (
            <Link
              key={path}
              id={"match-" + i}
              role="option"
              aria-selected={active === i}
              onMouseMove={() => setActive(i)}
              className="block rounded p-2 focus:bg-muted aria-selected:bg-muted"
              to={path}
              onClick={() => dialog.current?.close()}
            >
              {title}
            </Link>
          ))}
          {!results.length && "No matching pages."}
        </div>
      )}
    </dialog>
  )
}
