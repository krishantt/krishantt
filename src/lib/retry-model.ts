export type Flight = {
  x: number
  dir: 1 | -1
  stuck: boolean
  readyAt: number
  retries: number
}

export function flight(retries = 0, readyAt = 0): Flight {
  return { x: 0, dir: 1, stuck: false, readyAt, retries }
}

export function advance(
  flights: Flight[],
  now: number,
  elapsed: number,
  latency: boolean,
  strategy: "naive" | "backoff"
) {
  const next: Flight[] = []
  for (const req of flights) {
    if (now < req.readyAt) {
      next.push(req)
      continue
    }
    if (req.stuck) {
      req.stuck = false
      req.dir = -1
    }
    req.x += req.dir * 0.004 * Math.min(elapsed, now - req.readyAt)
    if (req.dir === 1 && req.x >= 1) {
      req.x = 1
      if (latency) {
        req.stuck = true
        req.readyAt = now + 1800
      } else req.dir = -1
    } else if (req.dir === -1 && req.x <= 0) {
      // An overloaded service returns a failure. Two callers retry immediately
      // in naive mode. Backoff gives one caller a bounded retry budget.
      if (latency && strategy === "naive") {
        next.push(flight(req.retries + 1, now), flight(req.retries + 1, now))
      } else if (latency && req.retries < 3) {
        next.push(flight(req.retries + 1, now + 500 * 2 ** req.retries))
      }
      continue
    }
    next.push(req)
  }
  return next.slice(0, 48)
}
