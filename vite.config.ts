import { community } from "./worker/community.ts"
import path from "path"
import mdx from "@mdx-js/rollup"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// MDX stores fence metadata on the syntax tree, outside the rendered props.
type FenceNode = {
  tagName?: string
  data?: { meta?: string }
  properties?: Record<string, unknown>
  children?: FenceNode[]
}

function exposeFenceTitles() {
  function visit(node: FenceNode) {
    if (node.tagName === "code" && node.data?.meta) {
      node.properties = { ...node.properties, metastring: node.data.meta }
    }
    node.children?.forEach(visit)
  }
  return visit
}

export default defineConfig({
  plugins: [
    {
      name: "local-community",
      configureServer(server) {
        const entries = new Map<string, string>()
        const GUESTBOOK = {
          async list({ limit }: { limit: number }) {
            return {
              keys: [...entries.keys()]
                .sort()
                .slice(0, limit)
                .map((name) => ({ name })),
            }
          },
          async get(key: string) {
            return entries.get(key) ?? null
          },
          async put(key: string, value: string) {
            entries.set(key, value)
          },
        }
        server.middlewares.use(async (req, res, next) => {
          if (!["/api/listening", "/api/guestbook"].includes(req.url ?? ""))
            return next()
          const chunks: Buffer[] = []
          for await (const chunk of req) {
            chunks.push(chunk)
            if (Buffer.concat(chunks).length > 4096) {
              res.writeHead(413).end()
              return
            }
          }
          const request = new Request("http://" + req.headers.host + req.url, {
            method: req.method,
            headers: req.headers as Record<string, string>,
            body: chunks.length ? Buffer.concat(chunks) : undefined,
          })
          const result = await community(request, {
            ...process.env,
            GUESTBOOK,
            GUESTBOOK_LIMIT: { limit: async () => ({ success: true }) },
          })
          res.writeHead(result.status, Object.fromEntries(result.headers))
          res.end(await result.text())
        })
      },
    },
    mdx({ rehypePlugins: [exposeFenceTitles] }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
})
