import { useEffect, useState } from "react"

type Note = { name: string; note: string; x: number | null; y: number | null }
export function Guestbook() {
  const [notes, setNotes] = useState<Note[]>([])
  const [pin, setPin] = useState<{ x: number; y: number } | null>(null)
  const [status, setStatus] = useState("Loading notes…")
  const [ready, setReady] = useState(false)
  const [sending, setSending] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    fetch("/api/guestbook", { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw Error()
        setNotes(await r.json())
        setReady(true)
        setStatus("")
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setStatus("The guestbook is offline. Please try again later.")
      })
    return () => controller.abort()
  }, [])
  return (
    <div className="space-y-5">
      <p className="text-sm">
        Tap the map to add an optional public pin. Use the arrow keys to move
        it.
      </p>
      <button
        aria-label="Place a pin"
        className="relative block aspect-[2/1] w-full bg-muted bg-[url('/images/land.svg')] bg-contain"
        onKeyDown={(e) => {
          const dx =
              Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft"),
            dy = Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp")
          if (dx || dy) {
            e.preventDefault()
            setPin({
              x: Math.min(100, Math.max(0, (pin?.x ?? 50) + dx)),
              y: Math.min(100, Math.max(0, (pin?.y ?? 50) + dy)),
            })
          }
        }}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          setPin(
            e.detail
              ? {
                  x: Math.round(((e.clientX - r.left) * 100) / r.width),
                  y: Math.round(((e.clientY - r.top) * 100) / r.height),
                }
              : (pin ?? { x: 50, y: 50 })
          )
        }}
      >
        {notes.map(
          ({ x, y, name }, i) =>
            x !== null &&
            y !== null && (
              <span
                key={i}
                title={name}
                className="absolute size-2 -translate-1/2 rounded-full bg-brand ring-1 ring-background"
                style={{ left: x + "%", top: y + "%" }}
              />
            )
        )}
        {pin && (
          <span
            className="absolute size-3 -translate-1/2 rounded-full bg-orange-600 ring-2 ring-white"
            style={{ left: pin.x + "%", top: pin.y + "%" }}
          />
        )}
      </button>
      {pin && (
        <button className="link" onClick={() => setPin(null)}>
          Remove pin
        </button>
      )}
      {ready && (
        <form
          className="grid gap-3"
          onSubmit={async (e) => {
            e.preventDefault()
            const form = e.currentTarget
            setSending(true)
            try {
              const r = await fetch("/api/guestbook", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  ...Object.fromEntries(new FormData(form)),
                  x: pin?.x ?? null,
                  y: pin?.y ?? null,
                }),
              })
              if (r.status === 429) {
                setStatus(
                  "That’s a lot of notes. Give it a minute, then try again."
                )
                return
              }
              if (!r.ok) throw Error()
              const entry = await r.json()
              setNotes((old) => [entry, ...old])
              form.reset()
              setPin(null)
              setStatus("Thanks for signing!")
            } catch {
              setStatus(
                "Couldn’t save your note. Check the fields and try again."
              )
            } finally {
              setSending(false)
            }
          }}
        >
          <input
            className="border p-3"
            name="name"
            aria-label="Name"
            required
            maxLength={40}
            placeholder="Name"
          />
          <textarea
            className="border p-3"
            name="note"
            aria-label="Public note"
            required
            maxLength={240}
            placeholder="Leave a public note…"
          />
          <button disabled={sending} className="link justify-self-start">
            {sending ? "Saving…" : "Sign the guestbook"}
          </button>
        </form>
      )}
      <p role="status">{status}</p>
      {notes.map((n, i) => (
        <blockquote className="rule pt-4 break-words" key={i}>
          <p className="voice text-xl">{n.note}</p>— {n.name}
        </blockquote>
      ))}
    </div>
  )
}
