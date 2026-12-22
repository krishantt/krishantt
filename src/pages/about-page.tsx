import { useState } from "react"
import { Link } from "react-router-dom"

import { ResumeDownload } from "@/components/resume-download"
import { formatMonthYear, personalInfo } from "@/lib/personal-info"
import { usePageMetadata } from "@/lib/metadata"
import { BOOKING_URL } from "@/lib/site"
import "./about.css"

const photos = [
  { src: "profile", alt: "Krishant Timilsina", caption: "Hello, that’s me." },
  {
    src: "manang-valley",
    alt: "Two walkers beneath the snowy peaks of Manang",
    caption: "Manang, on foot.",
  },
  {
    src: "manang-lake",
    alt: "Sunlight above a blue lake in Manang",
    caption: "Manang, in blue.",
  },
]

function PhotoStack() {
  const [index, setIndex] = useState(0)
  const photo = photos[index]
  return (
    <figure className="about-photos">
      <button
        type="button"
        className="print-stack"
        aria-label="Show next photograph"
        onClick={() => setIndex((index + 1) % photos.length)}
      >
        <span className="about-print" key={photo.src}>
          <img
            src={`/images/${photo.src}.jpg`}
            alt={photo.alt}
            width="240"
            height="240"
          />
          <span className="voice">{photo.caption}</span>
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 104 86"
          className="postmark"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <circle cx="43" cy="43" r="39" />
          <circle cx="43" cy="43" r="35" />
          <path d="M10 49l14-14 6 6 13-17 4 5 4-4 16 21 8 2M33 38l10-5 6 3 6-5M11 52h64M19 66h48" />
          <path d="M75 27q8 6 15 0t14 0M76 34q8 6 15 0t14 0M76 41q8 6 15 0t14 0" />
          <g
            stroke="none"
            fill="currentColor"
            fontFamily="monospace"
            fontWeight="bold"
            textAnchor="middle"
            letterSpacing="1.5"
          >
            <text x="43" y="63" fontSize="11">
              POKHARA
            </text>
            <text x="43" y="21" fontSize="8">
              NEPAL
            </text>
          </g>
        </svg>
      </button>
      <figcaption aria-live="polite">
        <span className="sr-only">{photo.alt}. </span>
        {index + 1} / {photos.length} · Tap to turn →
      </figcaption>
    </figure>
  )
}

function Mixtape() {
  return (
    <svg
      className="mixtape"
      viewBox="0 0 170 115"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <rect
        x="5"
        y="8"
        width="160"
        height="98"
        rx="8"
        fill="var(--background)"
      />
      <rect x="14" y="16" width="142" height="64" rx="4" />
      <path d="M15 41h140v11H15z" fill="#c56e44" stroke="none" />
      <path d="M15 53h140v7H15z" fill="#dcaa64" stroke="none" />
      <rect
        x="32"
        y="39"
        width="106"
        height="33"
        rx="16"
        fill="var(--background)"
      />
      {[50, 120].map((x) => (
        <g key={x}>
          <circle cx={x} cy="55.5" r="11" />
          <circle
            cx={x}
            cy="55.5"
            r="7"
            strokeDasharray="3 4"
            strokeWidth="4"
          />
        </g>
      ))}
      <path d="M69 51h32v10H69zM29 106l6-19h100l6 19M77 51v10m5-10v10" />
      <text
        x="85"
        y="33"
        fontSize="14"
        fontFamily="serif"
        fontStyle="italic"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
      >
        Side B · Slow songs
      </text>
      {[14, 156].map((x) => (
        <circle key={x} cx={x} cy="96" r="2" />
      ))}
    </svg>
  )
}

function Experience() {
  return (
    <section id="experience">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="voice">Where I’ve worked</h2>
        <ResumeDownload />
      </div>
      <ol className="career">
        {personalInfo.experience.map(({ org, roles }) => (
          <li key={org}>
            <h3 className="voice text-2xl">{org}</h3>
            {roles.map((role) => (
              <details key={role.title}>
                <summary>
                  <span>{role.title}</span>
                  <small>
                    {formatMonthYear(role.start)} –{" "}
                    {role.end ? formatMonthYear(role.end) : "now"}
                  </small>
                </summary>
                <div className="career-notes">
                  <p>
                    {[role.employmentType, role.location]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <ul className="list-disc space-y-2 pl-4">
                    {role.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              </details>
            ))}
          </li>
        ))}
      </ol>
    </section>
  )
}

function Background() {
  const skills = [
    ...personalInfo.skills,
    { title: "Focus", items: personalInfo.focusAreas },
    {
      title: "Speaks",
      items: personalInfo.languages.map((l) => `${l.name} (${l.proficiency})`),
    },
  ]
  return (
    <section className="about-index">
      <h2 className="voice mb-6">A few more details</h2>
      <details>
        <summary>Education</summary>
        {personalInfo.education.map((item) => (
          <div key={item.title}>
            <strong>{item.title}</strong>
            <p>
              {item.place} · {item.period}
            </p>
            {item.details.map((detail) => (
              <p key={detail}>{detail}</p>
            ))}
          </div>
        ))}
      </details>
      <details>
        <summary>Tools and languages</summary>
        {skills.map((group) => (
          <div key={group.title}>
            <strong>{group.title}</strong>
            <p>{group.items.join(", ")}</p>
          </div>
        ))}
      </details>
      <details>
        <summary>Project archive</summary>
        {personalInfo.projects.map((project) => (
          <div key={project.title}>
            <a className="link" href={project.href}>
              {project.title} ↗
            </a>
            <p>{project.summary}</p>
          </div>
        ))}
      </details>
      <details>
        <summary>Leadership, certifications and awards</summary>
        {[
          personalInfo.leadership,
          personalInfo.certifications,
          personalInfo.awards,
        ].map((items, i) => (
          <div key={i}>
            <strong>{["Leadership", "Certifications", "Awards"][i]}</strong>
            {items.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </div>
        ))}
      </details>
    </section>
  )
}

export function AboutPage() {
  usePageMetadata({
    title: "About",
    description:
      "I’m Krishant Timilsina, a software engineer in Pokhara, Nepal. A little about my life, my work at Lelapa AI and what I build after hours.",
    markdownPath: "/about.md",
  })
  return (
    <div className="about-journal">
      <section className="about-opening">
        <div>
          <h1 className="voice">Hi, I’m Krishant.</h1>
          <p className="voice text-[1.4rem] leading-snug">
            I live in Pokhara, Nepal. That mountain at the top of the page is
            Machhapuchhre.
          </p>
          <p>
            I’m a software engineer at Lelapa AI. I started out building the
            screens people use to manage API keys. These days I spend a lot of
            time moving the infrastructure underneath them.
          </p>
          <p>
            I have a habit of trying to automate anything I have to do twice.
            That’s how I ended up writing{" "}
            <Link className="link" to="/blog/automating-my-bathroom-scale">
              an iPhone app for my bathroom scale
            </Link>
            .
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <a className="link" href={`mailto:${personalInfo.basics.email}`}>
              Email me
            </a>
            <a className="link" href={BOOKING_URL}>
              Book a call ↗
            </a>
            <a href="#experience" className="link">
              Experience ↓
            </a>
          </div>
        </div>
        <PhotoStack />
      </section>
      <section className="about-offhours">
        <div>
          <Mixtape />
          <h2 className="voice">After hours</h2>
        </div>
        <div>
          <p>
            I’m a <em>One Piece</em> fan. When I say “just one more,” it’s worth
            checking whether I mean an episode or a season. I can get through
            three to six seasons in one sitting.
          </p>
          <p>
            Two movies I like are <em>How to Rob a Bank</em> and{" "}
            <em>Good Luck, Have Fun, Don’t Die</em>. Read them together and it
            sounds like someone gave me a terrible idea and wished me well.
          </p>
          <p>
            I like slow, modern songs in Nepali and English. I’d love to learn
            the violin. So far I’ve been doing a lot of listening.
          </p>
          <nav
            aria-label="More about me"
            className="flex flex-wrap gap-x-5 gap-y-2 text-sm"
          >
            <Link className="link" to="/now">
              Life lately
            </Link>
            <Link className="link" to="/uses">
              My desk
            </Link>
            <Link className="link" to="/photos">
              Photos
            </Link>
            <Link className="link" to="/work">
              Side projects
            </Link>
          </nav>
        </div>
      </section>
      <Experience />
      <Background />
    </div>
  )
}
