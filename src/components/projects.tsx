import { useState } from "react"
import "./projects.css"

const projects = [
  {
    name: "TailDeck",
    description:
      "Connect to multiple Tailscale and Headscale networks from the Mac menu bar.",
    action: ["Connect work", "Disconnect work"],
    repo: "krishantt/taildeck",
  },
  {
    name: "Chess-RL",
    repo: "bigya01/chess_rl",
    description:
      "A cross-platform chess game I built with Bindu Paudel using SFML. Can you spot mate in one?",
    action: ["Play Qh4#", "Undo move"],
  },
  {
    name: "Better BWS UI",
    repo: "krishantt/better-bws-ui",
    description:
      "Browse Bitwarden Secrets Manager projects and edit structured secrets.",
    action: ["Show JSON", "Show dotenv"],
  },
  {
    name: "Barefoot",
    description:
      "Read a Bluetooth scale and save the settled measurement to Apple Health.",
    action: ["Take reading", "Reset scale"],
    repo: "krishantt/barefoot",
  },
]

function Demo({ name, active }: { name: string; active: boolean }) {
  const dark = name === "TailDeck" || name === "Better BWS UI"
  if (name === "Chess-RL") {
    const board = [
      "♜♞♝♛♚♝♞♜",
      "♟♟♟♟ ♟♟♟",
      "        ",
      "    ♟   ",
      "      ♙ ",
      "     ♙  ",
      "♙♙♙♙♙  ♙",
      "♖♘♗♕♔♗♘♖",
    ].join("")
    return (
      <svg viewBox="0 0 360 202" aria-hidden="true">
        <rect width="360" height="202" fill="#ead2b7" />
        <g transform="translate(27 13)">
          {Array.from(board, (piece, i) => {
            const x = i % 8,
              y = Math.floor(i / 8)
            const glyph =
              active && i === 3 ? " " : active && i === 39 ? "♛" : piece
            return (
              <g key={i} transform={`translate(${22 * x} ${22 * y})`}>
                <rect
                  width="22"
                  height="22"
                  fill={
                    active && [3, 39].includes(i)
                      ? "#e2a455"
                      : (x + y) % 2
                        ? "#7b9b86"
                        : "#fffae8"
                  }
                />
                <text
                  x="11"
                  y="17"
                  fontSize="19"
                  fontFamily="serif"
                  textAnchor="middle"
                  fill="#162d29"
                >
                  {glyph}
                </text>
              </g>
            )
          })}
        </g>
        <g fill="#213e34" fontSize="13">
          <text x="223" y="77" fontSize="20" fontFamily="serif">
            {active ? "Checkmate" : "Black to move"}
          </text>
          <text x="224" y="106">
            1. f3 e5
          </text>
          <text x="224" y="127">
            {active ? "2. g4 Qh4#" : "2. g4 …"}
          </text>
        </g>
      </svg>
    )
  }
  return (
    <svg
      viewBox="0 0 360 202"
      aria-hidden="true"
      fill={dark ? "#faf8f1" : "#183f36"}
      fontSize="13"
    >
      <rect width="360" height="202" fill={dark ? "#aac7ba" : "#ead2b7"} />
      <rect
        x="49"
        y="29"
        width="266"
        height="156"
        rx="12"
        fill="#523719"
        opacity=".12"
      />
      <rect
        x="47"
        y="23"
        width="266"
        height="156"
        rx="12"
        fill={dark ? "#193531" : "#fffaf0"}
      />
      <text x="67" y="51" fontWeight="600">
        {name}
      </text>
      <path d="M47 64H313" stroke="#839c91" opacity=".32" />
      {name === "TailDeck" ? (
        ["Personal", "Work", "Lab"].map((label, i) => {
          const on = i === 0 || (i === 1 && active)
          return (
            <g key={label} transform={"translate(68 " + (87 + i * 34) + ")"}>
              <circle r="4" fill={on ? "#83e2b6" : "#708582"} />
              <text x="15" y="4">
                {label}
              </text>
              <rect
                x="190"
                y="-9"
                width="34"
                height="18"
                rx="9"
                fill={on ? "#339770" : "#647773"}
              />
              <circle cx={on ? 215 : 199} r="7" fill="white" />
            </g>
          )
        })
      ) : name === "Barefoot" ? (
        <>
          <text x="180" y="116" textAnchor="middle" fontSize="32">
            {active ? "68.4 kg" : "— kg"}
          </text>
          <text x="180" y="148" textAnchor="middle">
            {active ? "Reading settled" : "Waiting for scale"}
          </text>
        </>
      ) : (
        <text x="66" y="85" fontFamily="monospace" fill="#b7e7c9">
          {(active
            ? ["{", '  "region": "ktm",', '  "mode": "demo"', "}"]
            : ["REGION=ktm", "MODE=demo"]
          ).map((line, i) => (
            <tspan key={i} x="66" dy={i ? 21 : 0}>
              {line}
            </tspan>
          ))}
        </text>
      )}
    </svg>
  )
}

function Project({ project }: { project: (typeof projects)[number] }) {
  const [active, setActive] = useState(false)
  return (
    <article className="proj-card">
      <button
        type="button"
        className="proj-visual"
        aria-label={project.name + " demo: " + project.action[+active]}
        onClick={() => setActive(!active)}
      >
        <Demo name={project.name} active={active} />
      </button>
      <div className="proj-info">
        <h3 className="proj-name">
          <a href={"https://github.com/" + project.repo}>{project.name} ↗</a>
        </h3>
        <p className="proj-tagline">{project.description}</p>
        <div className="proj-footer">
          <button
            type="button"
            className="link text-sm"
            onClick={() => setActive(!active)}
          >
            {project.action[+active]}
          </button>
          <span className="text-xs text-muted-foreground">Demo</span>
        </div>
      </div>
    </article>
  )
}
export function Projects({ featured = false }: { featured?: boolean }) {
  return (
    <div className="proj-grid">
      {projects.slice(0, featured ? 2 : projects.length).map((project) => (
        <Project key={project.name} project={project} />
      ))}
    </div>
  )
}
