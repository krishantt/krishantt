import { test, expect } from "bun:test"
import { execFileSync } from "node:child_process"

test("Vite resolves the homepage and work page with interactive projects", () => {
  // Load the source graph through the same alias and MDX plugins used in dev.
  const output = execFileSync(
    "node",
    [
      "--input-type=module",
      "-e",
      `
    import { createServer } from "vite"
    const server = await createServer({
      server: { middlewareMode: true, hmr: false, watch: null },
      optimizeDeps: { noDiscovery: true },
      logLevel: "error",
    })
    try {
      const { render } = await server.ssrLoadModule("/src/entry-server.tsx")
      console.log(JSON.stringify(["/", "/work"].map(route =>
        [...render(route).matchAll(/aria-label="([^"]+) demo:/g)].map(m=>m[1])
      )))
    } finally {
      await server.close()
    }
  `,
    ],
    { encoding: "utf8" }
  )
  expect(JSON.parse(output.trim().split("\n").at(-1))).toEqual([
    ["TailDeck", "Chess-RL"],
    ["TailDeck", "Chess-RL", "Better BWS UI", "Barefoot"],
  ])
}, 20000)
