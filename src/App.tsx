import sections from "@/content/sections.json"
import { ExtraPage } from "@/pages/extra-page"
import { Commands } from "@/components/commands"
import { Route, Routes, useLocation } from "react-router-dom"

import { ScrollToTop } from "@/components/scroll-to-top"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import {
  AboutPage,
  BlogIndexPage,
  BlogPostPage,
  HomePage,
  NotFoundPage,
} from "@/pages"

export function App() {
  const { pathname } = useLocation()
  return (
    <>
      <ScrollToTop />
      <div className="flex min-h-svh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-10 focus:rounded-sm focus:bg-card focus:px-3 focus:py-2 focus:text-sm"
        >
          Skip to content
        </a>
        <SiteHeader />
        <Commands />
        <main key={pathname} id="main" className="shell mt-10 flex-1 sm:mt-12">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/blog" element={<BlogIndexPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            {Object.entries(sections).map(([path, [title, description]]) => (
              <Route
                key={path}
                path={path}
                element={<ExtraPage {...{ path, title, description }} />}
              />
            ))}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <SiteFooter />
      </div>
    </>
  )
}

export default App
