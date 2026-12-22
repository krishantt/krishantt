import { expect, test } from "bun:test"
import { community } from "../worker/community"
import sections from "../src/content/sections.json"
import { pageMetaFor } from "../worker/page-meta"

test("every section has a canonical page", () => {
  for (const [path, [title]] of Object.entries(sections)) {
    const meta = pageMetaFor(path, [])
    expect(meta.url).toBe("https://krishant.com.np" + path)
    expect(meta.title).toContain(title)
  }
})
test("guestbook validates origin, note length and coordinates before saving public fields", async () => {
  const entries = new Map()
  let allowed = true
  const limitedKeys = []
  const env = {
    GUESTBOOK_LIMIT: {
      async limit({ key }) {
        limitedKeys.push(key)
        return { success: allowed }
      },
    },
    GUESTBOOK: {
      async list() {
        return { keys: [...entries.keys()].map((name) => ({ name })) }
      },
      async put(k, v) {
        entries.set(k, v)
      },
      async get(k) {
        return entries.get(k)
      },
    },
  }
  const site = "https://krishant.com.np",
    url = site + "/api/guestbook"
  const data = { name: "Visitor", note: "Hello!", x: 25, y: 40 }
  function post(body, origin = site) {
    const json = JSON.stringify(body)
    return community(
      new Request(url, {
        method: "POST",
        headers: {
          origin,
          "cf-connecting-ip": "203.0.113.7",
          "content-type": "application/json",
          "content-length": String(json.length),
        },
        body: json,
      }),
      env
    )
  }
  expect((await post(data, "https://example.com")).status).toBe(403)
  for (const invalid of [
    { x: -1 },
    { y: 101 },
    { name: " " },
    { note: "a".repeat(241) },
  ]) {
    expect((await post({ ...data, ...invalid })).status).toBe(400)
  }
  expect((await post({ ...data, extra: "private" })).status).toBe(201)
  allowed = false
  expect((await post(data)).status).toBe(429)
  expect(new Set(limitedKeys)).toEqual(new Set(["203.0.113.7"]))
  delete env.GUESTBOOK_LIMIT
  expect((await post(data)).status).toBe(503)
  // Only the one accepted note was saved, and reading needs no limiter.
  expect(await (await community(new Request(url), env)).json()).toEqual([data])
})
test("unconfigured services do not show fabricated content", async () => {
  expect(
    (await community(new Request("https://localhost/api/guestbook"), {})).status
  ).toBe(503)
  expect(
    await (
      await community(new Request("https://localhost/api/listening"), {})
    ).json()
  ).toEqual({ configured: false })
})
