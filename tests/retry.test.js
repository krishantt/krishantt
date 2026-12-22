import { expect, test } from "bun:test"
import { advance, flight } from "../src/lib/retry-model"

test("backoff holds a failed request at the client until its retry deadline", () => {
  const failed = { ...flight(), dir: -1 }
  const waiting = advance([failed], 100, 16, true, "backoff")
  expect(waiting).toEqual([flight(1, 600)])
  expect(advance(waiting, 599, 16, true, "backoff")[0].x).toBe(0)
  expect(advance(waiting, 610, 11, true, "backoff")[0].x).toBeCloseTo(0.04)
  expect(
    advance([{ ...flight(3), dir: -1 }], 100, 16, true, "backoff")
  ).toEqual([])
})
test("naive mode fans out on failure and stops retrying when healthy", () => {
  const failed = { ...flight(), dir: -1 }
  expect(advance([failed], 100, 16, true, "naive")).toHaveLength(2)
  expect(advance([failed], 100, 16, false, "naive")).toHaveLength(0)
})

test("each Lab scenario produces the behaviour described to the reader", () => {
  function run(scene) {
    let flights = []
    let retries = false
    for (let now = 0; now <= 12000; now += 20) {
      if (now % 600 === 0) flights.push(flight())
      flights = advance(
        flights,
        now,
        20,
        scene !== "healthy",
        scene === "backoff" ? "backoff" : "naive"
      )
      retries ||= flights.some((f) => f.retries > 0)
    }
    return { retries, count: flights.length }
  }
  expect(run("healthy").retries).toBe(false)
  expect(run("naive")).toEqual({ retries: true, count: 48 })
  const backoff = run("backoff")
  expect(backoff.retries).toBe(true)
  expect(backoff.count).toBeLessThan(48)
})
