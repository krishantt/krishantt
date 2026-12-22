import { Link } from "react-router-dom"

import { usePageMetadata } from "@/lib/metadata"

export function NotFoundPage() {
  usePageMetadata({
    title: "Page not found",
    description:
      "The page you are looking for does not exist. Return home to continue browsing.",
  })

  return (
    <div>
      <svg
        viewBox="0 0 480 130"
        className="mb-8 max-w-md text-brand"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-label="A lost trekker at a fork in the trail"
        role="img"
      >
        <path
          d="M2 93l76-61 22 16 40-36 77 68m75-17 52-43 29 23 16-11 88 58"
          opacity=".35"
        />
        <path d="M5 117Q93 81 211 112T477 103M302 106V42m0 8h33l8 6-8 6h-33m0 6h-32l-8 6 8 6h32" />
        <circle cx="229" cy="58" r="7" />
        <path d="M220 55h21m-19-1 4-7h8l2 7m-11 12-5 24 14 1 1-24zM222 91l-10 20h7m10-19 9 20h7m-9-41 12 10 4-5m1-5-4 44M222 67q-13-5-14 18l11 1M240 40q-2-10 6-10t4 9l-5 5m0 5v1" />
      </svg>
      <h1 className="voice text-[2rem] leading-[1.1] tracking-[-0.02em] sm:text-[2.5rem]">
        404 · Off the trail
      </h1>
      <p className="measure mt-4 text-[1.0625rem] leading-relaxed text-muted-foreground">
        This path ends here. Head back home or pick up an essay.
      </p>
      <p className="mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-2 text-[0.9375rem]">
        <Link to="/" className="link">
          Home
        </Link>
        <Link to="/blog" className="link">
          Writing
        </Link>
      </p>
    </div>
  )
}
