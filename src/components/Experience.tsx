import { motion } from 'framer-motion'
import { Award, Boxes, BrainCircuit, Cloud, Database, GraduationCap, LayoutTemplate, Server, type LucideIcon } from 'lucide-react'
import { certifications, education, experience, skills } from '../data/profile'
import { Section } from './ui'

export function Experience() {
  return (
    <Section id="experience" eyebrow="Experience" title="Where I’ve shipped">
      <ol className="relative space-y-10 border-l hairline pl-6 sm:pl-8">
        {experience.map((r, n) => (
          <motion.li
            key={r.org + r.period}
            initial={{ opacity: 0, x: -8 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.4, delay: n * 0.05 }}
            className="relative"
          >
            <span className={`absolute top-1.5 -left-[29px] h-2.5 w-2.5 rounded-full ring-4 ring-ink-950 sm:-left-[37px] ${n === 0 ? 'bg-emerald-400' : 'bg-ink-600'}`} />
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-lg font-semibold text-white">{r.title}</h3>
              <span className="font-mono text-xs text-ink-400">{r.period}</span>
            </div>
            <p className="text-sm text-emerald-300/90">
              {r.org} · {r.link ? <a className="underline underline-offset-2" href={r.link.href}>{r.link.label}</a> : <span className="text-ink-500">{r.place}</span>}
            </p>
            <ul className="mt-3 space-y-1.5 text-[15px] text-ink-300">
              {r.points.map((pt) => (
                <li key={pt} className="flex gap-2.5"><span className="mt-2.5 h-px w-3 shrink-0 bg-ink-500" />{pt}</li>
              ))}
            </ul>
          </motion.li>
        ))}
      </ol>
    </Section>
  )
}

const ACCENTS: { icon: LucideIcon; bar: string; glow: string; iconBox: string; core: string; dot: string; hover: string }[] = [
  { icon: BrainCircuit, bar: 'from-emerald-400 to-teal-300', glow: 'bg-emerald-500/30', iconBox: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300', core: '!border-emerald-400/50 !bg-emerald-400/10 !text-emerald-200', dot: 'bg-emerald-300', hover: 'hover:border-emerald-400/40' },
  { icon: Server, bar: 'from-sky-400 to-cyan-300', glow: 'bg-sky-500/30', iconBox: 'border-sky-400/30 bg-sky-400/10 text-sky-300', core: '!border-sky-400/50 !bg-sky-400/10 !text-sky-200', dot: 'bg-sky-300', hover: 'hover:border-sky-400/40' },
  { icon: LayoutTemplate, bar: 'from-violet-400 to-fuchsia-300', glow: 'bg-violet-500/30', iconBox: 'border-violet-400/30 bg-violet-400/10 text-violet-300', core: '!border-violet-400/50 !bg-violet-400/10 !text-violet-200', dot: 'bg-violet-300', hover: 'hover:border-violet-400/40' },
  { icon: Cloud, bar: 'from-amber-400 to-orange-300', glow: 'bg-amber-500/30', iconBox: 'border-amber-400/30 bg-amber-400/10 text-amber-300', core: '!border-amber-400/50 !bg-amber-400/10 !text-amber-200', dot: 'bg-amber-300', hover: 'hover:border-amber-400/40' },
  { icon: Database, bar: 'from-rose-400 to-pink-300', glow: 'bg-rose-500/30', iconBox: 'border-rose-400/30 bg-rose-400/10 text-rose-300', core: '!border-rose-400/50 !bg-rose-400/10 !text-rose-200', dot: 'bg-rose-300', hover: 'hover:border-rose-400/40' },
  { icon: Boxes, bar: 'from-lime-400 to-emerald-300', glow: 'bg-lime-500/30', iconBox: 'border-lime-400/30 bg-lime-400/10 text-lime-300', core: '!border-lime-400/50 !bg-lime-400/10 !text-lime-200', dot: 'bg-lime-300', hover: 'hover:border-lime-400/40' },
]

export function Skills() {
  return (
    <Section id="skills" eyebrow="Toolbox" title="Skills matrix">
      <p className="-mt-4 mb-6 flex items-center gap-2 font-mono text-xs text-ink-400">
        <span className="inline-block h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.8)]" />
        Highlighted = core skills I use most in production
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((g, i) => {
          const a = ACCENTS[i % ACCENTS.length]
          const Icon = a.icon
          const rest = g.items.filter((s) => !g.core.includes(s))
          return (
            <motion.div
              key={g.group}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.35, delay: i * 0.05 }}
              className={`group relative overflow-hidden rounded-xl border hairline bg-ink-900 p-5 transition-colors ${a.hover}`}
            >
              <div className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${a.bar}`} />
              <div className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-40 blur-2xl transition-opacity group-hover:opacity-70 ${a.glow}`} />
              <div className="relative flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2.5 font-semibold text-white">
                  <span className={`grid h-8 w-8 place-items-center rounded-lg border ${a.iconBox}`}><Icon size={16} /></span>
                  {g.group}
                </h3>
                <span className="font-mono text-[11px] text-ink-500">{String(g.items.length).padStart(2, '0')}</span>
              </div>
              <ul className="relative mt-4 flex flex-wrap gap-1.5">
                {g.core.map((s) => (
                  <li key={s} className={`chip font-medium ${a.core}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${a.dot}`} />{s}
                  </li>
                ))}
                {rest.map((s) => <li key={s} className="chip">{s}</li>)}
              </ul>
            </motion.div>
          )
        })}
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="panel p-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-white"><GraduationCap size={18} className="text-emerald-300" /> Education</h3>
          <ul className="mt-4 space-y-4">
            {education.map((e) => (
              <li key={e.degree}>
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="font-medium text-ink-100">{e.degree}</p>
                  <span className="font-mono text-xs text-ink-400">{e.period}</span>
                </div>
                <p className="text-sm text-ink-400">{e.school}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="panel p-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-white"><Award size={18} className="text-emerald-300" /> Certifications</h3>
          <ul className="mt-4 space-y-3">
            {certifications.map((c) => (
              <li key={c.name} className="flex justify-between gap-4">
                <div>
                  <p className="text-ink-100">{c.name}</p>
                  <p className="text-sm text-ink-400">{c.issuer}</p>
                </div>
                <span className="font-mono text-xs text-ink-400">{c.year}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}
