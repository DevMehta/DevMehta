import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { projectLinks, projects, type Category } from '../data/profile'
import { Section } from './ui'

const filters: { id: 'all' | Category; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI & ML' },
  { id: 'fullstack', label: 'Full Stack' },
  { id: 'games', label: 'Games & Extensions' },
]

export default function Projects() {
  const [filter, setFilter] = useState<'all' | Category>('all')
  const list = filter === 'all' ? projects : projects.filter((p) => p.categories.includes(filter))
  const activeLabel = filters.find((f) => f.id === filter)?.label ?? 'All'

  return (
    <Section id="projects" eyebrow="More work" title="Project showcase" intro="Shipped products, client builds and game-jam experiments.">
      {/* Toggle buttons, not tabs: there are no tab panels, just one filtered grid. */}
      <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
        {filters.map((f) => {
          const count = f.id === 'all' ? projects.length : projects.filter((p) => p.categories.includes(f.id as Category)).length
          const active = filter === f.id
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f.id)}
              className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm transition-colors ${
                active ? 'border-emerald-400/60 bg-emerald-400/10 text-emerald-200' : 'hairline text-ink-300 hover:text-ink-100'
              }`}
            >
              {f.label}
              <span className="ml-1.5 font-mono text-[11px] text-ink-300" aria-hidden="true">{count}</span>
              <span className="sr-only">, {count} {count === 1 ? 'project' : 'projects'}</span>
            </button>
          )
        })}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        Showing {list.length} {list.length === 1 ? 'project' : 'projects'}{filter === 'all' ? '' : ` in ${activeLabel}`}
      </p>

      <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((p) => (
            <motion.article
              layout
              key={p.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              className="panel group flex flex-col p-5 transition-colors hover:border-line-strong"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-white">{p.title}</h3>
                  <p className="mt-0.5 text-sm text-ink-400">{p.tagline}</p>
                </div>
                {p.status && <span className="chip shrink-0 !text-[10px]">{p.status}</span>}
              </div>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-300">{p.description}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {p.stack.map((t) => <span key={t} className="font-mono text-[11px] text-ink-400">#{t.replace(/\s+/g, '')}</span>)}
              </div>
              {projectLinks(p).length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-x-4" aria-label={`${p.title} links`}>
                  {projectLinks(p).map((l) => (
                    <li key={l.href}>
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noreferrer"
                        className="group/link inline-flex min-h-11 items-center gap-1 text-sm text-cyan-300 hover:text-cyan-200"
                      >
                        {l.label}
                        <span className="sr-only"> for {p.title} (opens in a new tab)</span>
                        <ArrowUpRight size={14} aria-hidden="true" className="transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
    </Section>
  )
}
