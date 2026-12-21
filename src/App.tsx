import { useCallback, useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { Mail } from 'lucide-react'
import { site } from './config/site'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Systems from './components/Systems'
import Projects from './components/Projects'
import { Experience, Skills } from './components/Experience'
import Inquiry from './components/Inquiry'
import CommandPalette from './components/CommandPalette'
import CVModal from './components/CVModal'
import { GitHubIcon, LinkedInIcon } from './components/ui'

export default function App() {
  const [palette, setPalette] = useState(false)
  // Deep link: deveshmehta.runs-on.dev/#cv opens the printable résumé directly.
  const [cv, setCv] = useState(() => typeof window !== 'undefined' && window.location.hash === '#cv')
  // The demo anchor is created by React after the initial URL is loaded.
  useEffect(() => {
    if (window.location.hash !== '#rag-curation-system') return
    const frame = requestAnimationFrame(() => {
      document.getElementById('rag-curation-system')?.scrollIntoView()
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  const openCV = useCallback(() => setCv(true), [])
  const closeCV = useCallback(() => {
    setCv(false)
    if (window.location.hash === '#cv') history.replaceState(null, '', window.location.pathname)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:rounded-md focus:bg-emerald-400 focus:px-3 focus:py-2 focus:text-ink-950">
        Skip to content
      </a>
      <Nav onPalette={() => setPalette(true)} />
      <main id="main-content" tabIndex={-1}>
        <Hero onOpenCV={openCV} />
        <Systems />
        <Projects />
        <Experience />
        <Skills />
        <Inquiry />
      </main>
      <footer className="border-t hairline">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 text-sm text-ink-400 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© {new Date().getFullYear()} {site.name} · <span className="font-mono">{site.domain}</span></p>
          <div className="flex items-center gap-4">
            <a href={`mailto:${site.email}`} className="inline-flex items-center gap-1.5 hover:text-white"><Mail size={14} /> {site.email}</a>
            <a href={site.links.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="inline-grid size-9 place-items-center rounded hover:text-white"><GitHubIcon className="h-4 w-4" /></a>
            <a href={site.links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="inline-grid size-9 place-items-center rounded hover:text-white"><LinkedInIcon className="h-4 w-4" /></a>
          </div>
        </div>
      </footer>
      <CommandPalette open={palette} setOpen={setPalette} onOpenCV={openCV} />
      <CVModal open={cv} onClose={closeCV} />
    </MotionConfig>
  )
}
