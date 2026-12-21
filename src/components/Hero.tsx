import { motion } from 'framer-motion'
import { ArrowRight, FileText, Layers, MapPin, Mail } from 'lucide-react'
import { site, minimumsSummary } from '../config/site'
import SystemsConsole from './SystemsConsole'
import { GitHubIcon, LinkedInIcon, scrollToId } from './ui'

export default function Hero({ onOpenCV }: { onOpenCV: () => void }) {
  return (
    <header id="top" className="relative overflow-hidden pt-28 pb-16 sm:pt-36">
      <div className="grid-backdrop pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.4fr_1fr]">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <button
              onClick={() => scrollToId('commission')}
              className="group inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-full border border-emerald-500/30 bg-emerald-500/5 py-1.5 pr-4 pl-3 text-left text-xs transition-colors hover:border-emerald-400/60"
            >
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
              <span className="font-medium text-emerald-300">Available for Freelance</span>
              <span className="font-mono text-[11px] text-ink-400">{minimumsSummary}</span>
            </button>

            <h1 className="mt-7 text-5xl font-semibold text-white sm:text-6xl lg:text-7xl">{site.name}</h1>
            <p className="mt-3 bg-gradient-to-r from-emerald-300 to-cyan-300 bg-clip-text font-display text-xl font-medium text-transparent sm:text-2xl">
              {site.role}
            </p>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-300">
              I build production AI pipelines, automation systems and full-stack software. My work includes local LLM and speech pipelines,
              resilient financial-data migrations, and paid edge APIs. 3+ years shipping Python,
              React and cloud backends.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button className="btn btn-primary" onClick={() => scrollToId('commission')}>
                Commission a Project <ArrowRight size={16} />
              </button>
              <button className="btn btn-ghost" onClick={() => scrollToId('systems')}>
                <Layers size={16} /> View Systems
              </button>
              <a className="btn btn-ghost" href="#rag-curation-system">
                Try RAG Curation <ArrowRight size={16} />
              </a>
              <button className="btn btn-ghost" onClick={onOpenCV}>
                <FileText size={16} /> Printable CV
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-400">
              <span className="inline-flex items-center gap-1.5"><MapPin size={14} /> {site.location}</span>
              <a className="inline-flex items-center gap-1.5 hover:text-white" href={site.links.github} target="_blank" rel="noreferrer"><GitHubIcon className="h-3.5 w-3.5" /> DevMehta</a>
              <a className="inline-flex items-center gap-1.5 hover:text-white" href={site.links.linkedin} target="_blank" rel="noreferrer"><LinkedInIcon className="h-3.5 w-3.5" /> LinkedIn</a>
              <a className="inline-flex items-center gap-1.5 hover:text-white" href={`mailto:${site.email}`}><Mail size={14} /> Email</a>
            </div>
          </motion.div>

          <motion.figure
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mx-auto w-full max-w-[240px] sm:max-w-[320px]"
          >
            <div className="panel relative p-3">
              <div className="relative overflow-hidden rounded-[10px] bg-ink-900">
                <img
                  src="/devesh.jpg"
                  alt="Portrait of Devesh Mehta"
                  width={327}
                  height={532}
                  className="aspect-[4/5] w-full object-cover object-top saturate-[0.9]"
                  loading="eager"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent" />
                <div className="pointer-events-none absolute inset-0 rounded-[10px] ring-1 ring-inset ring-white/10" />
              </div>
              <figcaption className="mt-3 flex items-center justify-between px-1 font-mono text-[11px] text-ink-400">
                <span>devesh.mehta</span>
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> IST · UTC+5:30
                </span>
              </figcaption>
            </div>
          </motion.figure>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-16"
        >
          <div className="mb-3 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Systems &amp; architecture console</p>
              <p className="mt-1 text-sm text-ink-400">Inspect how my systems are built: switch tabs or type a command.</p>
            </div>
          </div>
          <SystemsConsole />
        </motion.div>
      </div>
    </header>
  )
}
