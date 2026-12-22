type Entry = { name: string; note: string; x: number | null; y: number | null }
type Store = {
  list(options: { limit: number }): Promise<{ keys: { name: string }[] }>
  get(key: string): Promise<string | null>
  put(key: string, value: string): Promise<void>
}
type Env = {
  GUESTBOOK?: Store
  GUESTBOOK_LIMIT?: {
    limit(options: { key: string }): Promise<{ success: boolean }>
  }
  SPOTIFY_CLIENT_ID?: string
  SPOTIFY_CLIENT_SECRET?: string
  SPOTIFY_REFRESH_TOKEN?: string
}

let cached: { until: number; data: object } | undefined
async function listening(env: Env) {
  const {
    SPOTIFY_CLIENT_ID: id,
    SPOTIFY_CLIENT_SECRET: secret,
    SPOTIFY_REFRESH_TOKEN: refresh,
  } = env
  if (!id || !secret || !refresh) return Response.json({ configured: false })
  if (cached && cached.until > Date.now()) return Response.json(cached.data)
  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { Authorization: "Basic " + btoa(id + ":" + secret) },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refresh,
    }),
  })
  if (!response.ok) return new Response(null, { status: 502 })
  const token = (await response.json()) as { access_token: string }
  const track = await fetch(
    "https://api.spotify.com/v1/me/player/currently-playing",
    { headers: { Authorization: "Bearer " + token.access_token } }
  )
  const song =
    track.status === 200
      ? ((await track.json()) as {
          is_playing: boolean
          item?: {
            type: string
            id: string
            name: string
            artists: { name: string }[]
          }
        })
      : null
  const item = song?.item
  const data =
    song?.is_playing && item?.type === "track"
      ? {
          configured: true,
          id: item.id,
          title: item.name + " · " + item.artists.map((a) => a.name).join(", "),
        }
      : { configured: true }
  cached = { until: Date.now() + 45000, data }
  return Response.json(data)
}

export async function community(request: Request, env: Env) {
  const url = new URL(request.url)
  if (url.pathname === "/api/listening") return listening(env)
  const store = env.GUESTBOOK
  if (!store) return new Response(null, { status: 503 })
  if (request.method === "GET") {
    const { keys } = await store.list({ limit: 50 })
    const notes = await Promise.all(
      keys.map(async (key) => JSON.parse((await store.get(key.name)) ?? "null"))
    )
    return Response.json(notes.filter(Boolean), {
      headers: { "Cache-Control": "no-store" },
    })
  }
  if (request.method !== "POST") return new Response(null, { status: 405 })
  if (
    request.headers.get("Origin") !== url.origin ||
    request.headers.get("Content-Type") !== "application/json"
  )
    return new Response(null, { status: 403 })
  if (Number(request.headers.get("Content-Length") ?? Infinity) > 4096)
    return new Response(null, { status: 413 })
  // Refuse public writes if the limiter binding is ever missing.
  if (!env.GUESTBOOK_LIMIT) return new Response(null, { status: 503 })
  const { success } = await env.GUESTBOOK_LIMIT.limit({
    key: request.headers.get("CF-Connecting-IP") ?? "unknown",
  })
  if (!success)
    return new Response(null, { status: 429, headers: { "Retry-After": "60" } })
  const body = (await request.json().catch(() => null)) as Entry | null
  if (!body || typeof body.name !== "string" || typeof body.note !== "string")
    return new Response(null, { status: 400 })
  const { x, y } = body,
    name = body.name.trim(),
    note = body.note.trim()
  if (
    !name ||
    !note ||
    name.length > 40 ||
    note.length > 240 ||
    !(
      (x === null && y === null) ||
      [x, y].every((v) => typeof v === "number" && v >= 0 && v <= 100)
    )
  )
    return new Response(null, { status: 400 })
  const entry = { name, note, x, y }
  await store.put(
    String(9999999999999 - Date.now()) + "-" + crypto.randomUUID(),
    JSON.stringify(entry)
  )
  return Response.json(entry, { status: 201 })
}
