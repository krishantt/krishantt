# Personal Site (Hugo Replacement)

A `bun` + Vite + React site that replaces the old Hugo site in `hugo.old`.
It uses shadcn/ui components and MDX-based blog posts.

## Stack

- React + TypeScript + Vite
- shadcn/ui (`radix-mira` style)
- Tailwind CSS v4
- MDX for blog content

## Run locally

```bash
bun install
bun run dev
```

## Build

```bash
bun run build
bun run preview
```

## Add a new blog post

1. Create a file under `src/content/posts/<slug>.mdx`
2. Add `meta` export at the top:

```mdx
export const meta = {
  title: "Your title",
  date: "2026-03-07",
  summary: "One-line post summary",
  tags: ["Tag1", "Tag2"],
}

Your post content goes here.
```

The post will automatically appear in `/blog` and be available at `/blog/<slug>`.

## Interactive pages

Vite keeps guestbook entries in memory until the server restarts. In production they
live in the Cloudflare KV namespace bound as `GUESTBOOK`, and `GUESTBOOK_LIMIT` allows
3 notes a minute per IP address. Without the KV binding the guestbook is offline.
To remove a note, delete its key from the namespace in the Cloudflare dashboard. Entries are public
and appear immediately, with at most 50 displayed. Each KV key is one entry.
Map pins are optional and
selected manually. The map uses [Natural Earth land outlines](https://www.naturalearthdata.com/).

The listening indicator stays hidden without server-side Spotify settings.
Provide `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` and `SPOTIFY_REFRESH_TOKEN`
as Worker secrets or in the environment of the local dev process. The refresh
token needs the `user-read-currently-playing` scope. Configuring these makes the
currently playing track publicly visible. Keep them out of client-side variables.
