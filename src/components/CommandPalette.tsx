import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Briefcase, Code2, Copy, FileText, FolderGit2, Layers, Mail, Search, Send, Sparkles, Wrench } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { site } from '../config/site'
import { scrollToId } from './ui'

interface Action { id: string; label: string; hint: string; icon: LucideIcon; run: () => void; keywords?: string }

export default function CommandPalette({ open, setOpen, onOpenCV }: { open: boolean; setOpen: (v: boolean) => void; onOpenCV: () => void }) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const actions: Action[] = useMemo(() => {
    const go = (id: string) => () => scrollToId(id)
    return [
      { id: 'commission', label: 'Commission a project', hint: 'Jump', icon: Send, run: go('commission'), keywords: 'hire freelance budget contact form' },
      { id: 'console', label: 'Systems & architecture console', hint: 'Jump', icon: Sparkles, run: go('top'), keywords: 'architecture terminal clipagent bizstack' },
      { id: 'systems', label: 'Flagship systems', hint: 'Jump', icon: Layers, run: go('systems'), keywords: 'qbo xero clipagent bizstack' },
      { id: 'rag', label: 'Try RAG Curation Engine', hint: 'Jump', icon: FolderGit2, run: go('rag-curation-system'), keywords: 'open-source dataset curation chunks audit' },
      { id: 'projects', label: 'Project showcase', hint: 'Jump', icon: FolderGit2, run: go('projects') },
      { id: 'experience', label: 'Experience', hint: 'Jump', icon: Briefcase, run: go('experience'), keywords: 'work jobs' },
      { id: 'skills', label: 'Skills, education & certifications', hint: 'Jump', icon: Wrench, run: go('skills') },
      { id: 'cv', label: 'Open printable CV', hint: 'Action', icon: FileText, run: onOpenCV, keywords: 'resume pdf print' },
      { id: 'copy-email', label: `Copy email · ${site.email}`, hint: 'Action', icon: Copy, run: () => { void navigator.clipboard?.writeText(site.email) }, keywords: 'contact' },
      { id: 'mail', label: 'Send an email', hint: 'Link', icon: Mail, run: () => { window.location.href = `mailto:${site.email}` } },
      { id: 'github', label: 'GitHub · DevMehta', hint: 'Link', icon: Code2, run: () => window.open(site.links.github, '_blank', 'noopener') },
      { id: 'linkedin', label: 'LinkedIn', hint: 'Link', icon: ArrowRight, run: () => window.open(site.links.linkedin, '_blank', 'noopener') },
    ]
  }, [onOpenCV])

  const filtered = actions.filter((a) => (a.label + ' ' + (a.keywords ?? '')).toLowerCase().includes(q.toLowerCase().trim()))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(!open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  useEffect(() => {
    if (open) {
      setQ('')
      setSel(0)
      window.setTimeout(() => inputRef.current?.focus(), 10)
    }
  }, [open])

  useEffect(() => setSel(0), [q])

  const runAt = (n: number) => {
    const a = filtered[n]
    if (!a) return
    setOpen(false)
    window.setTimeout(a.run, 30)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-start justify-center bg-ink-950/70 px-4 pt-[14vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="panel w-full max-w-lg overflow-hidden !bg-ink-900 shadow-2xl"
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpen(false)
              else if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, filtered.length - 1)) }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)) }
              else if (e.key === 'Enter') { e.preventDefault(); runAt(sel) }
            }}
          >
            <div className="flex items-center gap-3 border-b hairline px-4">
              <Search size={16} className="text-ink-500" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Jump to a section or run an action…"
                className="h-12 flex-1 bg-transparent text-sm text-ink-100 outline-none placeholder:text-ink-500"
                aria-controls="cmdk-list"
                aria-activedescendant={filtered[sel] ? `cmdk-${filtered[sel].id}` : undefined}
              />
              <kbd className="rounded border hairline px-1.5 font-mono text-[10px] text-ink-500">esc</kbd>
            </div>
            <ul id="cmdk-list" role="listbox" className="max-h-80 overflow-y-auto p-1.5">
              {filtered.length === 0 && <li className="px-3 py-6 text-center text-sm text-ink-500">No matches</li>}
              {filtered.map((a, n) => {
                const Icon = a.icon
                return (
                  <li
                    key={a.id}
                    id={`cmdk-${a.id}`}
                    role="option"
                    aria-selected={n === sel}
                    onMouseMove={() => setSel(n)}
                    onClick={() => runAt(n)}
                    className={`flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm ${n === sel ? 'bg-ink-800 text-white' : 'text-ink-300'}`}
                  >
                    <Icon size={15} className={n === sel ? 'text-emerald-300' : 'text-ink-500'} />
                    <span className="flex-1">{a.label}</span>
                    <span className="font-mono text-[10px] text-ink-500">{a.hint}</span>
                  </li>
                )
              })}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
