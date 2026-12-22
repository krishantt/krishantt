import { useEffect, useState } from "react"

export function Listening() {
  const [song, setSong] = useState<{ title: string; id: string } | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    async function refresh() {
      try {
        const response = await fetch("/api/listening", {
          signal: controller.signal,
        })
        const data = response.ok ? await response.json() : null
        setSong(data?.id ? data : null)
        if (data?.configured && !controller.signal.aborted)
          timer = window.setTimeout(refresh, 60000)
      } catch {
        setSong(null)
      }
    }
    let timer: number
    void refresh()
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [])
  return song ? (
    <a className="link" href={"https://open.spotify.com/track/" + song.id}>
      ♫ {song.title}
    </a>
  ) : null
}
