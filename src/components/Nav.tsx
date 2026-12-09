import { useEffect, useState } from 'react'
import { Command, Menu, X } from 'lucide-react'
import { scrollToId } from './ui'

const links = [
  { id: 'systems', label: 'Systems' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
]

export default function Nav({ onPalette }: { onPalette: () => void }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (id: string) => {
    setOpen(false)
    scrollToId(id)
  }

  return (
    <nav className={`fixed inset-x-0 top-0 z-50 transition-colors ${scrolled || open ? 'border-b hairline bg-ink-950/80 backdrop-blur-md' : 'border-b border-transparent'}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <button onClick={() => go('top')} className="font-mono text-sm text-ink-100">
          <span className="text-emerald-400">~/</span>devesh<span className="text-ink-500">.mehta</span>
        </button>
        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <button key={l.id} onClick={() => go(l.id)} className="rounded-md px-3 py-1.5 text-sm text-ink-300 hover:text-white">
              {l.label}
            </button>
          ))}
          <button onClick={onPalette} className="ml-2 inline-flex items-center gap-1.5 rounded-md border hairline px-2.5 py-1.5 font-mono text-[11px] text-ink-400 hover:text-ink-100" aria-label="Open command palette">
            {isMac ? <Command size={12} /> : 'Ctrl'} K
          </button>
          <button onClick={() => go('commission')} className="btn btn-primary ml-2 !py-1.5">Hire me</button>
        </div>
        <div className="flex items-center gap-2 md:hidden">
          <button onClick={onPalette} className="rounded-md border hairline p-2 text-ink-300" aria-label="Open command palette"><Command size={16} /></button>
          <button onClick={() => setOpen(!open)} className="rounded-md border hairline p-2 text-ink-300" aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t hairline px-5 py-3 md:hidden">
          {[...links, { id: 'commission', label: 'Commission a project' }].map((l) => (
            <button key={l.id} onClick={() => go(l.id)} className="block w-full rounded-md px-2 py-2.5 text-left text-ink-200 hover:bg-ink-850">{l.label}</button>
          ))}
        </div>
      )}
    </nav>
  )
}
