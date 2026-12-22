import { Desk } from "@/components/desk"
import { Link } from "react-router-dom"
import { Projects } from "@/components/projects"
import { Listening } from "@/components/listening"
import { Guestbook } from "@/components/guestbook"
import { RetryStorm } from "@/components/retry-storm"
import { usePageMetadata } from "@/lib/metadata"

function Entries({ rows }: { rows: string[][] }) {
  return (
    <dl>
      {rows.map(([label, body, url]) => (
        <div
          className="rule grid gap-2 py-5 sm:grid-cols-[1fr_2fr]"
          key={label}
        >
          <dt className="voice text-xl">
            {url ? (
              <a className="link" href={url}>
                {label} ↗
              </a>
            ) : (
              label
            )}
          </dt>
          <dd>{body}</dd>
        </div>
      ))}
    </dl>
  )
}

function Content({ path }: { path: string }) {
  switch (path) {
    case "/work":
      return <Projects />
    case "/guestbook":
      return <Guestbook />
    case "/lab":
      return (
        <div className="space-y-5">
          <RetryStorm />
          <Link className="link" to="/blog/when-system-fights-back">
            Read the story behind the experiment →
          </Link>
        </div>
      )
    case "/now":
      return (
        <div className="measure space-y-6 text-lg">
          <p>
            At Lelapa AI, I work on infrastructure migrations with Terraform and
            Kubernetes. I started out building the screens people use to manage
            API keys. These days I spend more time on the services behind them.
          </p>
          <p>
            On my own projects I’m experimenting with coding agents. The
            question I keep coming back to is how much of what I tell an agent
            twice could become a test, a script or a better default.
          </p>
          <Link className="link" to="/blog/building-the-software-factory">
            How I work with AI agents →
          </Link>
          <h2 className="voice pt-6 text-3xl">After work</h2>
          <p>
            I’m building a homelab. The longer I spend thinking about
            automation, the harder it gets to do anything twice without
            wondering if I could make a computer do it for me.
          </p>
          <p>
            I keep saying I want to learn the violin. So far I’ve made it as far
            as wanting to learn the violin.
          </p>
          <Link className="link" to="/uses">
            Take a look around my desk →
          </Link>
          <Listening />
        </div>
      )
    case "/uses":
      return (
        <>
          <Desk />
          <Entries
            rows={[
              [
                "Editor",
                "Zed, with Tokyo Night, Bearded icons and a 20 px font.",
              ],
              [
                "Terminal",
                "Rex running Zsh, with Starship for the prompt and mise for switching tool versions.",
              ],
              [
                "Coding agents",
                "Claude, Pi and OpenCode. I also use T3 Code to work across repositories.",
              ],
              [
                "Development",
                "Git, Homebrew, Bun and uv. I have OrbStack for containers, kubectl for Kubernetes and DBeaver for databases.",
              ],
              [
                "Everyday apps",
                "Ardia is my default browser. I use Notion for notes and Hevy to log workouts.",
              ],
              [
                "Audio",
                "Anker Soundcore Q11i headphones and a Microlab speaker system from the 2000s. I’m still looking for a good pair of earbuds.",
              ],
              ["Everyday carry", "iPhone 14 and Apple Watch SE 3."],
              [
                "Subscriptions",
                "OpenCode Go, Claude Pro, ChatGPT Plus, Google AI Plus, iCloud+, Spotify and Hevy.",
              ],
              [
                "Homelab",
                "I’m still building my homelab. Proxmox VE is the first thing I plan to install.",
              ],
              [
                "This site",
                "React, TypeScript and Tailwind CSS. I write in MDX and serve the generated pages with a Cloudflare Worker.",
              ],
            ]}
          />
        </>
      )
    case "/shelf":
      return (
        <Entries
          rows={[
            [
              "Addressing Cascading Failures",
              "Start here for a deeper look at why retries can keep a service down after the original fault has cleared.",
              "https://sre.google/sre-book/addressing-cascading-failures/",
            ],
            [
              "Timeouts, retries, and backoff with jitter",
              "A practical companion to the retry experiment in the lab.",
              "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/",
            ],
            [
              "The Twelve-Factor App",
              "A short collection of ideas about configuration, deployments and the boundary between a process and its environment.",
              "https://12factor.net/",
            ],
          ]}
        />
      )
    case "/changelog":
      return (
        <Entries
          rows={[
            [
              "November 2026",
              "Published an account of building a workflow around AI coding agents.",
            ],
            [
              "July 2026",
              "Graduated in computer engineering from Pulchowk Campus.",
            ],
            [
              "January 2025",
              "Moved into full-stack and platform engineering at Lelapa AI.",
            ],
            [
              "August 2024",
              "Started working with Lelapa AI as a freelance frontend developer.",
            ],
            ["June 2023", "Joined Evakon Technologies as a design intern."],
          ]}
        />
      )
    case "/photos":
      return (
        <section>
          <div className="grid gap-6 sm:grid-cols-2">
            {[
              [
                "valley",
                "Two walkers on a path beneath snow-covered peaks in Manang",
                "01 / The valley",
              ],
              [
                "lake",
                "A streak of sunlight over the snowy ridge above a blue lake in Manang",
                "02 / The lake",
              ],
            ].map(([slug, alt, label]) => (
              <figure key={slug}>
                <a
                  href={`/images/manang-${slug}.jpg`}
                  className="block cursor-zoom-in"
                >
                  <img
                    src={`/images/manang-${slug}.jpg`}
                    alt={alt}
                    width={1500}
                    height={2000}
                    className="w-full"
                  />
                </a>
                <figcaption className="mt-3 font-mono text-xs text-muted-foreground">
                  {label}
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="voice mt-10 text-2xl">The rest are still uploading…</p>
          <p className="mt-1 text-muted-foreground">
            Which is impressive, considering I only took two.
          </p>
        </section>
      )
    case "/colophon":
      return (
        <div className="measure space-y-5">
          <p className="voice text-2xl">
            The line across the top of the page follows the Annapurna range as
            seen from Pokhara. Look for the split summit of Machhapuchhre.
          </p>
          <p>
            Newsreader sets the essays and headlines. IBM Plex Sans and Mono
            handle navigation, small details and code.
          </p>
          <p>
            React renders the pages to HTML at build time. Essays live in MDX,
            and a Cloudflare Worker serves the site. The guestbook uses land
            outlines from{" "}
            <a className="link" href="https://www.naturalearthdata.com/">
              Natural Earth
            </a>
            .
          </p>
          <p>
            Press ⌘ K or Ctrl K to jump between pages. Try the tilde key for a
            small terminal, or tap my name on the homepage.
          </p>
        </div>
      )
  }
}

export function ExtraPage({
  path,
  title,
  description,
}: {
  path: string
  title: string
  description: string
}) {
  usePageMetadata({ path, title, description })
  return (
    <>
      <h1 className="voice text-5xl tracking-tight">{title}</h1>
      <p className="mt-3 mb-9 text-muted-foreground">{description}</p>
      <Content path={path} />
    </>
  )
}
