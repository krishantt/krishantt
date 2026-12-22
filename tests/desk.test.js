import { expect, test } from "bun:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { Desk } from "../src/components/desk"

test("desk illustration exposes four named controls and starts on the laptop", () => {
  const html = renderToStaticMarkup(createElement(Desk))
  const buttons = [...html.matchAll(/<button[^>]+>/g)].map(([tag]) => tag)
  expect(buttons).toHaveLength(4)
  for (const [index, device] of [
    "MacBook Air",
    "Dell S2721HN",
    "iPhone 14",
    "Apple Watch SE 3",
  ].entries()) {
    expect(buttons[index]).toContain(`aria-label="${device}"`)
    expect(buttons[index]).toContain(`aria-pressed="${index === 0}"`)
  }
  expect(html).toContain("Apple M4")
  expect(html).toContain("built-in keyboard and trackpad")
})
