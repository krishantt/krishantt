import { Link } from "react-router-dom"
import { PostRow } from "@/components/post-row"
import { ResumeDownload } from "@/components/resume-download"
import { SectionHeading } from "@/components/section-heading"
import { Projects } from "@/components/projects"
import { FeaturedEssay } from "@/components/featured-essay"
import { getAllPosts } from "@/lib/blog"
import { usePageMetadata } from "@/lib/metadata"
import { BOOKING_URL } from "@/lib/site"
import { Listening } from "@/components/listening"

export function HomePage() {
  const posts = getAllPosts()
  usePageMetadata({
    description:
      "Krishant Timilsina is a software engineer in Pokhara, Nepal, working on platform and product engineering: cloud infrastructure, APIs, and the interfaces on top.",
  })
  return (
    <div className="space-y-14 sm:space-y-16">
      <section>
        <div className="intro">
          <figure className="portrait">
            <img
              src="/images/profile.jpg"
              width="800"
              height="800"
              alt="Krishant Timilsina"
            />
            <svg
              viewBox="0 0 126 36"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 32Q28 -8 22 9L13 30M5 20Q11 24 39 3Q22 18 16 19L34 31M31 24Q42 7 35 21Q46 10 42 17M50 15Q40 30 53 20L60 14Q54 13 58 20Q62 24 51 25Q62 24 76 3Q79 -1 65 25Q78 9 75 18T86 17Q79 29 92 16Q86 30 100 16L96 24Q106 10 105 19T119 15M116 7Q102 32 122 18M106 13L124 10M53 9L54 8M22 34Q66 24 112 28" />
            </svg>
          </figure>
          <h1 className="voice">
            I build software that has to keep working after the interesting part
            is over.
          </h1>
          <p className="mt-5 text-[1.0625rem]">
            I’m Krishant, a software engineer based in Pokhara, Nepal. I work at{" "}
            <a className="link" href="https://lelapa.ai">
              Lelapa AI
            </a>
            .
          </p>
          <p className="mt-1 text-muted-foreground">
            Ask me about migrations, retries, and the cutover nobody blogs
            about.
          </p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <ResumeDownload />
            <a className="link" href={BOOKING_URL}>
              Book a call ↗
            </a>
            <a className="link" href="https://github.com/krishantt">
              GitHub ↗
            </a>
          </div>
        </div>
        <div className="mt-7 text-sm text-muted-foreground">
          <Link
            to="/now"
            className="mr-2 inline-flex items-center gap-2 text-brand"
          >
            <span className="size-2 rounded-full bg-[#c1683a]" />
            Currently
          </Link>{" "}
          Building a homelab and trying to automate every part of my life.{" "}
          <Listening />
        </div>
      </section>
      <section className="space-y-5">
        <SectionHeading
          title="Writing"
          action={
            <Link className="link text-sm" to="/blog">
              All posts →
            </Link>
          }
        />
        {posts[0] && <FeaturedEssay post={posts[0]} />}
        <ul>
          {posts.slice(1, 4).map((post) => (
            <PostRow key={post.slug} post={post} />
          ))}
        </ul>
      </section>
      <section className="space-y-5">
        <SectionHeading
          title="Side projects"
          action={
            <Link className="link text-sm" to="/work">
              All projects →
            </Link>
          }
        />
        <Projects featured />
      </section>
    </div>
  )
}
