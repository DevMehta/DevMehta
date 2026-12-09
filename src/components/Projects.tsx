import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { projects, type Category } from '../data/profile'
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

  return (
    <Section id="projects" eyebrow="More work" title="Project showcase" intro="Shipped products, client builds and game-jam experiments.">
      <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
        {filters.map((f) => {
          const count = f.id === 'all' ? projects.length : projects.filter((p) => p.categories.includes(f.id as Category)).length
          return (
            <button
              key={f.id}
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                filter === f.id ? 'border-emerald-400/60 bg-emerald-400/10 text-emerald-200' : 'hairline text-ink-400 hover:text-ink-100'
              }`}
            >
              {f.label} <span className="ml-1 font-mono text-[11px] opacity-60">{count}</span>
            </button>
          )
        })}
      </div>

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
                {p.stack.map((t) => <span key={t} className="font-mono text-[11px] text-ink-500">#{t.replace(/\s+/g, '')}</span>)}
              </div>
              {p.link && (
                <a href={p.link.href} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1 self-start text-sm text-cyan-300 hover:text-cyan-200">
                  {p.link.label} <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              )}
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
    </Section>
  )
}
