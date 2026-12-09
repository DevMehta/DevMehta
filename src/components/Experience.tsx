import { motion } from 'framer-motion'
import { Award, GraduationCap } from 'lucide-react'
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
            <p className="text-sm text-emerald-300/90">{r.org} <span className="text-ink-500">· {r.place}</span></p>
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

export function Skills() {
  return (
    <Section id="skills" eyebrow="Toolbox" title="Skills matrix">
      <div className="grid gap-px overflow-hidden rounded-xl border hairline bg-[var(--color-line)] sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((g) => (
          <div key={g.group} className="bg-ink-900 p-5">
            <h3 className="font-mono text-xs uppercase tracking-wider text-ink-400">{g.group}</h3>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {g.items.map((s) => <li key={s} className="chip">{s}</li>)}
            </ul>
          </div>
        ))}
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
