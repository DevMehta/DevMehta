import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Printer, X } from 'lucide-react'
import { site } from '../config/site'
import { certifications, education, experience, projectLinks, ragEngineLinks, skills, type ProjectLink } from '../data/profile'

const contactLinks = [
  { label: site.domain, href: site.url },
  { label: site.email, href: `mailto:${site.email}` },
  { label: 'github.com/DevMehta', href: site.links.github },
  { label: 'linkedin.com/in/devesh-mehta-se', href: site.links.linkedin },
]

const highlights = [
  { value: '~80%', label: 'manual accounting effort removed' },
  { value: '3', label: 'junior engineers led' },
  { value: '5', label: 'products shipped: open-source toolkit, SaaS API, Chrome extension, 2 games' },
  { value: '3+ yrs', label: 'Python, React & cloud backends' },
]

const cvProjects: { name: string; stack: string; text: string; link?: ProjectLink; links?: ProjectLink[] }[] = [
  {
    name: 'RAG Curation Engine',
    stack: 'Python · JSONL · Docker',
    text: 'Apache-2.0 toolkit I created and maintain: turns messy HTML, Markdown, chat logs and CSV exports into clean, deduplicated RAG/training chunks with a readiness report. Runs locally; published on PyPI and Docker Hub.',
    links: ragEngineLinks,
  },
  {
    name: 'QBO → Xero Migration Engine',
    stack: 'Flask · React · Docker · Redis · AWS RDS · OAuth2',
    text: 'Resilient client migration platform: token refresh on 401, exponential backoff on 429, idempotency keys and checkpointed, resumable jobs. ~80% less manual accounting effort.',
  },
  {
    name: 'ClipAgent',
    stack: 'Python · faster-whisper · pyannote · Ollama/Mistral · FFmpeg',
    text: 'Fully local GPU pipeline: transcribes and diarizes long videos, scores segments with a local LLM, renders 9:16 subtitled clips and auto-publishes to YouTube and Facebook.',
  },
  {
    name: 'BizStack API',
    stack: 'Cloudflare Workers · Polar',
    text: 'Paid HTML-to-Markdown API for LLM ingestion with sanitization, 100/min and 1,000/hr rate limits, a 5 MB cap and pay-as-you-go credits.',
    link: { label: 'bizstack-api.deveshmehta1001.workers.dev', href: 'https://bizstack-api.deveshmehta1001.workers.dev/' },
  },
  {
    name: 'Read Aloud Auto Next',
    stack: 'JavaScript · Chrome Extension API · TTS',
    text: 'Published Chrome extension for hands-free reading with multi-page navigation and synchronized text-to-speech; monetized via Patreon.',
    link: { label: 'Chrome Web Store', href: 'https://chromewebstore.google.com/detail/read-aloud-auto-next-nove/hofdhgialpedbclcgdagnggkpcjekkeb' },
  },
  {
    name: 'Prashnottari',
    stack: 'Flask · Socket.IO',
    text: 'Real-time multiplayer quiz platform with room matchmaking and live leaderboards.',
    link: { label: 'github.com/DevMehta/Prashnottari', href: 'https://github.com/DevMehta/Prashnottari' },
  },
  {
    name: 'Tether · Space Rein',
    stack: 'Unity · C# · Blender · WebGL · Android',
    text: 'GMTK Game Jam WebGL physics game with custom rope mechanics, and a 3D Android space game on the Amazon Appstore.',
    links: [
      { label: 'itch.io', href: 'https://vert3d.itch.io/tether' },
      { label: 'Amazon Appstore', href: 'https://www.amazon.com/Vibes-SpaceRein/dp/B0973M966K' },
    ],
  },
]

/** Printable résumé. Deliberately contains no phone number. */
export default function CVModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.classList.add('cv-open')
    closeRef.current?.focus()
    const prevTitle = document.title
    document.title = 'Devesh_Mehta_Resume'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.classList.remove('cv-open')
      document.title = prevTitle
    }
  }, [open, onClose])

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          id="cv-overlay"
          className="fixed inset-0 z-[70] overflow-y-auto bg-ink-950/85 px-3 py-6 backdrop-blur-sm sm:px-6 sm:py-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <div className="no-print mx-auto mb-4 flex max-w-[210mm] items-center justify-end gap-2">
            <div className="flex gap-2">
              <button className="btn btn-primary !py-1.5" onClick={() => window.print()}>
                <Printer size={14} /> Print / Save PDF
              </button>
              <button ref={closeRef} className="btn btn-ghost !px-2.5 !py-1.5" onClick={onClose} aria-label="Close résumé">
                <X size={16} />
              </button>
            </div>
          </div>

          <motion.article
            id="printable-cv"
            role="dialog"
            aria-modal="true"
            aria-label="Printable résumé"
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 12, opacity: 0 }}
            className="cv-sheet mx-auto max-w-[210mm] overflow-hidden rounded-lg bg-white font-sans text-[12px] leading-[1.5] text-slate-700 shadow-2xl"
          >
            {/* Header band */}
            <header className="cv-band relative bg-[#0b0f14] px-8 pt-7 pb-6 text-slate-200 sm:px-10">
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400" />
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                <div>
                  <h1 className="font-display text-[30px] leading-none font-semibold tracking-tight text-white">{site.name}</h1>
                  <p className="mt-2 font-display text-[14px] font-medium text-emerald-300">{site.role}</p>
                  <p className="mt-1 text-[11.5px] text-slate-400">Indore, India · remote worldwide · available for freelance</p>
                </div>
                <ul className="space-y-0.5 text-right font-mono text-[10.5px]">
                  {contactLinks.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} className="text-slate-300 hover:text-white">{l.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </header>

            {/* Impact strip */}
            <ul className="cv-strip grid grid-cols-2 border-b border-slate-200 bg-slate-50 sm:grid-cols-4">
              {highlights.map((h, i) => (
                <li key={h.label} className={`px-5 py-3 ${i > 0 ? 'sm:border-l sm:border-slate-200' : ''}`}>
                  <p className="font-display text-[18px] leading-tight font-semibold text-slate-900">{h.value}</p>
                  <p className="text-[10.5px] leading-snug text-slate-500">{h.label}</p>
                </li>
              ))}
            </ul>

            <div className="cv-body grid gap-x-8 px-8 py-6 sm:grid-cols-[1fr_200px] sm:px-10">
              {/* Main column */}
              <div className="cv-main min-w-0">
                <CvSection title="Profile">
                  <p>
                    AI/ML and full stack engineer with 3+ years building production AI pipelines, automation systems and full-stack
                    software in Python, React and the cloud. Designed and built a financial-data migration platform that removed ~80% of
                    manual accounting effort and led three engineers extending it. Ships end to end: local LLM and speech pipelines,
                    resilient OAuth2 integrations, paid edge APIs, and open-source RAG data tooling published on PyPI and Docker Hub.
                  </p>
                </CvSection>

                <CvSection title="Experience">
                  <div className="space-y-3.5">
                    {experience.map((r) => (
                      <div key={r.org + r.period} className="cv-item">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <h3 className="font-display text-[13px] font-semibold text-slate-900">{r.title}</h3>
                          <span className="font-mono text-[10.5px] whitespace-nowrap text-slate-500">{r.period}</span>
                        </div>
                        <p className="text-[11.5px] font-medium text-emerald-700">
                          {r.org} · {r.link ? <a className="underline underline-offset-2" href={r.link.href}>{r.link.label}</a> : <span className="font-normal text-slate-400">{r.place}</span>}
                        </p>
                        <ul className="mt-1 space-y-0.5">
                          {r.points.map((p) => (
                            <li key={p} className="relative pl-3.5 before:absolute before:top-[0.62em] before:left-0 before:h-[3px] before:w-[3px] before:rounded-full before:bg-emerald-500">{p}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </CvSection>

                <CvSection title="Selected projects">
                  <div className="space-y-2.5">
                    {cvProjects.map((p) => (
                      <div key={p.name} className="cv-item">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <h3 className="font-display text-[12.5px] font-semibold text-slate-900">{p.name}</h3>
                          <span className="font-mono text-[10px] text-slate-500">{p.stack}</span>
                        </div>
                        <p>{p.text}</p>
                        {projectLinks(p).length > 0 && (
                          <p className="font-mono text-[10px]">
                            {projectLinks(p).map((l, i) => (
                              <span key={l.href}>
                                {i > 0 && ' · '}
                                <a className="text-teal-700 underline decoration-teal-700/30 underline-offset-2" href={l.href}>{l.label}</a>
                              </span>
                            ))}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </CvSection>
              </div>

              {/* Sidebar */}
              <aside className="cv-side min-w-0 sm:border-l sm:border-slate-200 sm:pl-6">
                <CvSection title="Tech stack">
                  <div className="space-y-2.5">
                    {skills.map((g) => (
                      <div key={g.group} className="cv-item">
                        <h3 className="mb-1 text-[10.5px] font-semibold text-slate-800">{g.group}</h3>
                        <ul className="flex flex-wrap gap-1">
                          {g.items.map((s) => (
                            <li key={s} className="cv-pill rounded border border-slate-200 bg-slate-50 px-1.5 py-px font-mono text-[9.5px] text-slate-600">{s}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </CvSection>

                <CvSection title="Education">
                  <div className="space-y-2">
                    {education.map((e) => (
                      <div key={e.degree} className="cv-item">
                        <h3 className="text-[11.5px] font-semibold text-slate-900">{e.degree.replace(/ \((MCA|BCA)\)/, '')} <span className="font-normal text-slate-500">({e.degree.match(/\((\w+)\)/)?.[1]})</span></h3>
                        <p className="text-[10.5px] text-slate-500">{e.school}</p>
                        <p className="font-mono text-[10px] text-slate-400">{e.period}</p>
                      </div>
                    ))}
                  </div>
                </CvSection>

                <CvSection title="Certifications">
                  <ul className="space-y-1.5">
                    {certifications.map((c) => (
                      <li key={c.name} className="cv-item text-[10.5px]">
                        <span className="font-medium text-slate-800">{c.name}</span>
                        <span className="block text-slate-500">{c.issuer} · {c.year}</span>
                      </li>
                    ))}
                  </ul>
                </CvSection>
              </aside>
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

function CvSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="cv-section mb-5 last:mb-0">
      <h2 className="mb-2 flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.18em] text-slate-500 uppercase">
        <span className="h-px w-3 bg-emerald-500" aria-hidden="true" />
        {title}
      </h2>
      {children}
    </section>
  )
}
