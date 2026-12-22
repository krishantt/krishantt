import { Link } from "react-router-dom"

import type { BlogPost } from "@/lib/blog"
import { formatDate } from "@/utils/format-date"

// Minimal ink-line editorial illustration: abstract connected nodes suggesting
// distributed systems / ideas in motion.
function EssayIllustration() {
  return (
    <svg
      viewBox="0 0 120 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="featured-essay-illustration"
      aria-hidden="true"
    >
      <line x1="20" y1="40" x2="55" y2="25" stroke="currentColor" strokeWidth="1" strokeOpacity="0.35" />
      <line x1="55" y1="25" x2="90" y2="40" stroke="currentColor" strokeWidth="1" strokeOpacity="0.35" />
      <line x1="20" y1="40" x2="55" y2="58" stroke="currentColor" strokeWidth="1" strokeOpacity="0.35" />
      <line x1="55" y1="58" x2="90" y2="40" stroke="currentColor" strokeWidth="1" strokeOpacity="0.35" />
      <line x1="55" y1="25" x2="55" y2="58" stroke="currentColor" strokeWidth="1" strokeOpacity="0.25" />
      <circle cx="20" cy="40" r="5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="55" cy="25" r="4" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="90" cy="40" r="5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="55" cy="58" r="3.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="55" cy="25" r="1.5" fill="currentColor" />
      <circle cx="90" cy="40" r="1.5" fill="currentColor" />
      {/* ink dash strokes suggesting handwriting */}
      <line x1="8" y1="16" x2="22" y2="16" stroke="currentColor" strokeWidth="1" strokeOpacity="0.2" strokeLinecap="round" />
      <line x1="8" y1="20" x2="18" y2="20" stroke="currentColor" strokeWidth="1" strokeOpacity="0.15" strokeLinecap="round" />
      <line x1="98" y1="58" x2="112" y2="58" stroke="currentColor" strokeWidth="1" strokeOpacity="0.2" strokeLinecap="round" />
      <line x1="98" y1="62" x2="108" y2="62" stroke="currentColor" strokeWidth="1" strokeOpacity="0.15" strokeLinecap="round" />
    </svg>
  )
}

type FeaturedEssayProps = {
  post: BlogPost
}

export function FeaturedEssay({ post }: FeaturedEssayProps) {
  return (
    <Link to={`/blog/${post.slug}`} className="featured-essay group">
      <div className="featured-essay-art">
        <EssayIllustration />
      </div>
      <div className="featured-essay-body">
        <p className="featured-essay-eyebrow">
          Latest essay · {formatDate(post.date)}
        </p>
        <p className="featured-essay-title voice">{post.title}</p>
        <p className="featured-essay-summary">{post.summary}</p>
        <span className="featured-essay-cta link">
          Read →
        </span>
      </div>
    </Link>
  )
}
