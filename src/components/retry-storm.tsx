import { useCallback, useEffect, useRef, useState } from "react"

import { advance, flight, type Flight } from "@/lib/retry-model"

const SPAWN_INTERVAL = 600

function lerp(x: number, min: number, max: number) {
  return min + x * (max - min)
}

export function RetryStorm() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reqsRef = useRef<Flight[]>([])
  const lastFrame = useRef(0)
  const lastSpawn = useRef(0)
  const rafRef = useRef<number>(0)

  const [scene, setScene] = useState<"healthy" | "naive" | "backoff">("healthy")
  const latency = scene !== "healthy"
  const strategy = scene === "backoff" ? "backoff" : "naive"
  const [metrics, setMetrics] = useState({ active: 0, retries: 0 })

  const latencyRef = useRef(latency)

  useEffect(() => {
    latencyRef.current = latency
  }, [latency])

  const draw = useCallback((ctx: CanvasRenderingContext2D, now: number) => {
    const W = ctx.canvas.width
    const H = ctx.canvas.height
    const dark = document.documentElement.classList.contains("dark")

    const bg = dark ? "#101619" : "#fbfbf8"
    const fg = dark ? "#e8e9e4" : "#1a1a14"
    const muted = dark ? "#93a0a4" : "#5b6670"
    const forest = dark ? "#7fc0b4" : "#12564f"
    const terracotta = dark ? "#d9856a" : "#c4603a"
    const amber = "#d4a017"
    const boxBg = dark ? "#151d21" : "#f0f1ec"
    const border = dark ? "#232d31" : "#e2e4de"

    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    // boxes
    const bW = 72,
      bH = 44,
      by = H / 2 - bH / 2
    const aX = 12,
      sX = W - 12 - bW

    function drawBox(x: number, label: string, busy: boolean) {
      ctx.fillStyle = busy ? `${amber}22` : boxBg
      ctx.strokeStyle = busy ? amber : border
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.roundRect(x, by, bW, bH, 4)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = busy ? amber : fg
      ctx.font = `600 11px "IBM Plex Sans Variable", sans-serif`
      ctx.textAlign = "center"
      ctx.fillText(label, x + bW / 2, H / 2 + 4)
    }

    const anyStuck = reqsRef.current.some((r) => r.stuck)
    drawBox(aX, "Client", false)
    drawBox(sX, "Service", anyStuck && latencyRef.current)

    // lane
    const laneY = H / 2
    const laneXStart = aX + bW + 4
    const laneXEnd = sX - 4
    ctx.strokeStyle = `${muted}40`
    ctx.lineWidth = 1
    ctx.setLineDash([4, 6])
    ctx.beginPath()
    ctx.moveTo(laneXStart, laneY)
    ctx.lineTo(laneXEnd, laneY)
    ctx.stroke()
    ctx.setLineDash([])

    // requests
    const spread = 10
    for (let i = 0; i < reqsRef.current.length; i++) {
      const req = reqsRef.current[i]
      if (!req.stuck && req.readyAt > now) continue
      const cx = lerp(req.x, laneXStart, laneXEnd)
      const cy = laneY + ((i % 7) - 3) * (spread / 3)
      const r = req.retries > 0 ? 4.5 : 5.5
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      if (req.stuck) ctx.fillStyle = terracotta
      else if (req.dir === -1) ctx.fillStyle = `${forest}99`
      else ctx.fillStyle = forest
      ctx.fill()
      if (req.retries > 0) {
        ctx.strokeStyle = terracotta
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    }

    // labels
    ctx.font = `11px "IBM Plex Sans Variable", sans-serif`
    ctx.textAlign = "left"
    ctx.fillStyle = forest
    ctx.fillText("●", W - 90, H - 8)
    ctx.fillStyle = terracotta
    ctx.fillText("●", W - 90, H - 22)
    ctx.fillStyle = muted
    ctx.fillText("request", W - 80, H - 8)
    ctx.fillText("retry / waiting", W - 80, H - 22)
  }, [])

  const [stopped, setStopped] = useState<boolean | null>(null)
  const clockRef = useRef(0)
  useEffect(() => {
    clockRef.current = 0
    reqsRef.current = []
    lastSpawn.current = -SPAWN_INTERVAL
  }, [scene])
  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d")
    if (!ctx) return
    const paused =
      stopped ?? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    lastFrame.current = 0
    function tick(time: number) {
      const elapsed = lastFrame.current
        ? Math.min(64, time - lastFrame.current)
        : 0
      lastFrame.current = time
      if (!paused) clockRef.current += elapsed
      const clock = clockRef.current
      if (clock - lastSpawn.current >= SPAWN_INTERVAL) {
        reqsRef.current.push(flight())
        lastSpawn.current = clock
      }
      const flights = advance(
        reqsRef.current,
        clock,
        paused ? 0 : elapsed,
        latency,
        strategy
      )
      reqsRef.current = flights
      const active = flights.filter((r) => r.stuck || r.readyAt <= clock)
      const retries = active.filter((r) => r.retries > 0).length
      setMetrics((prev) =>
        prev.active === active.length && prev.retries === retries
          ? prev
          : { active: active.length, retries }
      )
      draw(ctx!, clock)
      if (!paused) rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [draw, latency, strategy, stopped])
  return (
    <div className="retry-storm not-prose">
      <div className="retry-storm-header">
        <span className="retry-storm-title">
          What happens when a service slows down?
        </span>
        <span className="retry-storm-desc">
          Each dot is a request. Try a failure, then switch to backoff and watch
          how many requests are in flight.
        </span>
        <div
          className="my-3 flex flex-wrap gap-2"
          role="group"
          aria-label="Run a scenario"
        >
          {(
            [
              ["healthy", "1. Healthy service"],
              ["naive", "2. Trigger failure"],
              ["backoff", "3. Try backoff"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={scene === id}
              className={`retry-storm-btn ${scene === id ? "active" : ""}`}
              onClick={() => {
                setScene(id)
                setStopped(false)
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <span role="status" className="font-sans text-sm">
          {scene === "healthy"
            ? "Requests come back successfully. There’s nothing to retry."
            : scene === "naive"
              ? "The service is failing. After about two seconds each failure sends two more requests. Watch the queue grow."
              : "The same service is still failing. Each request retries after 0.5, 1 and 2 seconds, then gives up. Fewer requests pile up."}
        </span>
        {stopped === null && (
          <span className="hidden font-sans text-sm motion-reduce:block">
            Motion is paused. Pick a scenario to start.
          </span>
        )}
      </div>
      <canvas
        ref={canvasRef}
        width={520}
        height={130}
        className="retry-storm-canvas"
        aria-label="Requests travelling between the client and the service"
      />
      <div className="retry-storm-controls">
        <button
          className="retry-storm-btn"
          onClick={() =>
            setStopped(
              !(
                stopped ??
                window.matchMedia("(prefers-reduced-motion: reduce)").matches
              )
            )
          }
        >
          {stopped === null ? (
            <>
              <span className="motion-reduce:hidden">Pause</span>
              <span className="hidden motion-reduce:inline">Start</span>
            </>
          ) : stopped ? (
            "Resume"
          ) : (
            "Pause"
          )}
        </button>
        <div className="retry-storm-metrics">
          <span>
            <span className="retry-storm-metric-val">{metrics.active}</span>
            <span className="retry-storm-metric-lbl"> active</span>
          </span>
          <span>
            <span
              className="retry-storm-metric-val"
              style={{ color: "var(--tc)" }}
            >
              {metrics.retries}
            </span>
            <span className="retry-storm-metric-lbl"> retrying</span>
          </span>
        </div>
      </div>
    </div>
  )
}
