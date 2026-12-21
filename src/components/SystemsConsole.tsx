import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Boxes, Cpu, Database, Gauge, Radio, Terminal } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { minimumsSummary } from '../config/site'
import { WindowBar, scrollToId } from './ui'

type TargetId = 'clipagent' | 'qbo-xero' | 'bizstack' | 'rag-curation' | 'readiness'

interface Node { label: string; sub: string; accent?: boolean }
interface Target {
  id: TargetId
  title: string
  icon: LucideIcon
  command: string
  summary: string
  flow: Node[]
  facts: [string, string][]
  snippet: { file: string; lines: string[] }
  jump?: string
}

const targets: Target[] = [
  {
    id: 'rag-curation',
    title: 'RAG Curation',
    icon: Database,
    command: 'inspect rag-curation',
    summary: 'I built and maintain an open-source tool for preparing and auditing data before it goes into a RAG pipeline.',
    flow: [
      { label: 'Read', sub: 'HTML · chat · tables' },
      { label: 'Clean', sub: 'page boilerplate' },
      { label: 'Mask', sub: 'common patterns' },
      { label: 'Deduplicate', sub: 'exact · near' },
      { label: 'Chunk', sub: 'preserve structure', accent: true },
      { label: 'Export', sub: 'JSONL · audit report' },
    ],
    facts: [
      ['licence', 'Apache-2.0'],
      ['runtime', 'Python standard library'],
      ['release', 'GitHub · PyPI · Docker Hub'],
      ['processing', 'local'],
    ],
    snippet: {
      file: 'terminal (from the source checkout)',
      lines: [
        'python -m pip install curation-engine',
        'curation-engine export samples/ --chunk --audit -o chunks.jsonl',
        'curation-engine audit chunks.jsonl',
      ],
    },
    jump: 'rag-curation-system',
  },
  {
    id: 'clipagent',
    title: 'ClipAgent',
    icon: Cpu,
    command: 'inspect clipagent --arch',
    summary: 'Fully local AI media pipeline: long-form video in, published Shorts and Reels out.',
    flow: [
      { label: 'Ingest', sub: 'YouTube · FFmpeg' },
      { label: 'Transcribe', sub: 'faster-whisper' },
      { label: 'Diarize', sub: 'pyannote' },
      { label: 'Score', sub: 'Ollama · Mistral', accent: true },
      { label: 'Render', sub: '9:16 · subtitles' },
      { label: 'Publish', sub: 'YouTube · Facebook' },
    ],
    facts: [
      ['inference', 'local GPU'],
      ['transcripts', 'word-level + speakers'],
      ['clip cuts', 'sentence boundaries'],
      ['LLM scoring', 'deterministic settings'],
    ],
    snippet: {
      file: 'pipeline.yaml (illustrative)',
      lines: [
        'stages:',
        '  - ingest:     { source: youtube, audio: 16k_mono }',
        '  - transcribe: { model: faster-whisper, words: true }',
        '  - diarize:    { model: pyannote }',
        '  - score:      { llm: mistral@ollama, seed: fixed }',
        '  - render:     { aspect: "9:16", subtitles: burn_in }',
        '  - publish:    [youtube_shorts, facebook_reels]',
      ],
    },
    jump: 'systems',
  },
  {
    id: 'qbo-xero',
    title: 'QBO → Xero',
    icon: Boxes,
    command: 'inspect qbo-xero --resilience',
    summary: 'Client financial-data migration platform built to finish every run, even through expired tokens, rate limits and restarts.',
    flow: [
      { label: 'QuickBooks', sub: 'OAuth2 source' },
      { label: 'Extract', sub: 'Flask jobs' },
      { label: 'Queue', sub: 'Redis' },
      { label: 'Retry layer', sub: '401 · 429 · keys', accent: true },
      { label: 'Xero', sub: 'OAuth2 target' },
      { label: 'Store', sub: 'AWS RDS' },
    ],
    facts: [
      ['manual effort', '~80% reduction'],
      ['team', 'led 3 engineers'],
      ['on 401', 'refresh token, replay'],
      ['on 429', 'exponential backoff'],
    ],
    snippet: {
      file: 'retry.py (illustrative)',
      lines: [
        '@resumable(checkpoint="batch")',
        'def push_batch(batch, *, attempt=0):',
        '    key = idempotency_key(batch.source_ids)',
        '    res = xero.post(batch, headers={"Idempotency-Key": key})',
        '    if res.status == 401: refresh_token(); return push_batch(batch)',
        '    if res.status == 429: backoff(attempt); return push_batch(batch, attempt=attempt + 1)',
        '    commit_checkpoint(batch.id)',
      ],
    },
    jump: 'systems',
  },
  {
    id: 'bizstack',
    title: 'BizStack API',
    icon: Radio,
    command: 'inspect bizstack --edge',
    summary: 'A paid HTML-to-Markdown API running on Cloudflare’s edge, with every request metered and rate-limited.',
    flow: [
      { label: 'Request', sub: 'POST /convert' },
      { label: 'Guard', sub: '≤ 5 MB · sanitize' },
      { label: 'Rate limit', sub: '100/min · 1k/hr', accent: true },
      { label: 'Credits', sub: 'Polar' },
      { label: 'Convert', sub: 'HTML → MD' },
      { label: 'Response', sub: 'markdown + balance' },
    ],
    facts: [
      ['runtime', 'Cloudflare Workers'],
      ['billing', 'pay-as-you-go credits'],
      ['limits', '100/min · 1,000/hr'],
      ['status', 'live'],
    ],
    snippet: {
      file: 'worker.ts (illustrative)',
      lines: [
        'export default {',
        '  async fetch(req, env) {',
        '    if (size(req) > 5 * MB) return tooLarge()',
        '    if (!(await limiter.allow(ip(req)))) return tooMany()',
        '    if (!(await credits.debit(email))) return paymentRequired()',
        '    return json({ markdown: convert(sanitize(html)) })',
        '  },',
        '}',
      ],
    },
    jump: 'systems',
  },
  {
    id: 'readiness',
    title: 'Freelance readiness',
    icon: Gauge,
    command: 'status --freelance',
    summary: 'Open for freelance work: AI pipelines, automation and full-stack builds, delivered remotely from IST.',
    flow: [
      { label: 'Brief', sub: 'budget-gated form' },
      { label: 'Discovery', sub: 'calendar call' },
      { label: 'Scope', sub: 'milestones' },
      { label: 'Build', sub: 'tested increments', accent: true },
      { label: 'Ship', sub: 'CI/CD · Docker' },
      { label: 'Handover', sub: 'docs · support' },
    ],
    facts: [
      ['status', 'available'],
      ['timezone', 'IST · UTC+5:30'],
      ['shipped', 'Open-source toolkit · API · extension · games'],
      ['minimums', minimumsSummary.replace('Minimums: ', '')],
    ],
    snippet: {
      file: 'stack.json',
      lines: [
        '{',
        '  "ai":       ["Ollama", "Mistral", "faster-whisper", "pyannote", "OpenCV", "PyTorch"],',
        '  "backend":  ["Python", "Flask", "FastAPI", "Django", "Node", "Redis", "OAuth2"],',
        '  "frontend": ["React", "TypeScript", "Tailwind"],',
        '  "infra":    ["AWS", "Cloudflare Workers", "Docker", "GitHub Actions"],',
        '  "extras":   ["Unity", "C#", "Blender", "WebGL"]',
        '}',
      ],
    },
    jump: 'commission',
  },
]

const ids = targets.map((t) => t.id)

function Flow({ nodes }: { nodes: Node[] }) {
  const reduce = useReducedMotion()
  const [pulse, setPulse] = useState(0)
  useEffect(() => {
    if (reduce) return
    const t = window.setInterval(() => setPulse((p) => (p + 1) % nodes.length), 900)
    return () => window.clearInterval(t)
  }, [nodes.length, reduce])

  return (
    <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6" aria-label="Architecture flow">
      {nodes.map((n, i) => {
        const live = !reduce && i === pulse
        return (
          <li key={n.label} className="relative">
            <div
              className={`h-full rounded-lg border px-3 py-2.5 transition-colors duration-300 ${
                n.accent ? 'border-emerald-500/40 bg-emerald-500/[0.06]' : 'hairline bg-ink-900/60'
              } ${live ? '!border-cyan-400/70 !bg-cyan-400/[0.07]' : ''}`}
            >
              <p className="flex items-center gap-1.5 font-mono text-[10px] text-ink-400">
                <span className={`h-1.5 w-1.5 rounded-full ${live ? 'bg-cyan-300' : n.accent ? 'bg-emerald-400' : 'bg-ink-600'}`} />
                {String(i + 1).padStart(2, '0')}
              </p>
              <p className="mt-1 text-sm font-medium text-ink-100">{n.label}</p>
              <p className="font-mono text-[10px] text-ink-400">{n.sub}</p>
            </div>
            {i < nodes.length - 1 && (
              <ArrowRight size={12} className="absolute top-1/2 -right-[11px] z-10 hidden -translate-y-1/2 text-ink-600 lg:block" aria-hidden="true" />
            )}
          </li>
        )
      })}
    </ol>
  )
}

type Line = { kind: 'in' | 'out' | 'err'; text: ReactNode }

export default function SystemsConsole() {
  const [active, setActive] = useState<TargetId>('rag-curation')
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<Line[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const t = targets.find((x) => x.id === active)!

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase()
    if (!cmd) return
    const echo: Line = { kind: 'in', text: cmd }
    const [verb, arg] = cmd.split(/\s+/)
    let out: Line
    if (verb === 'help') out = { kind: 'out', text: 'commands: ls · inspect <system> · status · hire · clear' }
    else if (verb === 'ls') out = { kind: 'out', text: ids.join('  ') }
    else if (verb === 'clear') { setHistory([]); setInput(''); return }
    else if (verb === 'status') { setActive('readiness'); out = { kind: 'out', text: 'available for freelance · IST · UTC+5:30' } }
    else if (verb === 'hire' || verb === 'contact') { out = { kind: 'out', text: 'opening commission form…' }; window.setTimeout(() => scrollToId('commission'), 250) }
    else if (verb === 'inspect' || verb === 'cat' || verb === 'open') {
      const match = ids.find((id) => arg && (id === arg || id.startsWith(arg) || id.replace('-', '') === arg.replace(/[^a-z]/g, '')))
      if (match) { setActive(match); out = { kind: 'out', text: `loaded ${match}` } }
      else out = { kind: 'err', text: `unknown system "${arg ?? ''}" · try: ls` }
    } else out = { kind: 'err', text: `command not found: ${verb} · try: help` }
    setHistory((h) => [...h, echo, out].slice(-6))
    setInput('')
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    run(input)
  }

  return (
    <div className="panel overflow-hidden shadow-2xl shadow-emerald-950/20">
      <WindowBar title="devesh@systems: ~/architecture" right={<span className="hidden font-mono text-[11px] text-ink-500 sm:inline">type <span className="text-ink-300">help</span> below</span>} />

      <div className="flex gap-1 overflow-x-auto border-b hairline px-2 py-1.5" role="group" aria-label="Select a system">
        {targets.map((x) => {
          const Icon = x.icon
          const on = x.id === active
          return (
            <button
              key={x.id}
              aria-pressed={on}
              onClick={() => setActive(x.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors ${
                on ? 'bg-ink-800 text-white' : 'text-ink-400 hover:bg-ink-850 hover:text-ink-200'
              }`}
            >
              <Icon size={14} className={on ? 'text-emerald-300' : ''} /> {x.title}
            </button>
          )
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={t.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="space-y-4 p-4">
          <div>
            <p className="code text-ink-300"><span className="text-emerald-400">❯</span> {t.command}</p>
            <p className="mt-1 text-sm text-ink-300">{t.summary}</p>
          </div>

          <Flow nodes={t.flow} />

          <div className="grid gap-3 md:grid-cols-[1fr_1.5fr]">
            <dl className="grid grid-cols-2 content-start gap-2">
              {t.facts.map(([k, v]) => (
                <div key={k} className="rounded-md border hairline p-2.5">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-ink-400">{k}</dt>
                  <dd className="mt-0.5 text-[13px] text-ink-100">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="min-w-0 rounded-md border hairline bg-ink-950/60">
              <p className="border-b hairline px-3 py-1.5 font-mono text-[10px] text-ink-400">{t.snippet.file}</p>
              <pre className="code overflow-x-auto px-3 py-2 text-[11.5px] text-ink-200">{t.snippet.lines.join('\n')}</pre>
            </div>
          </div>

          {t.jump && (
            <button onClick={() => scrollToId(t.jump!)} className="inline-flex items-center gap-1.5 font-mono text-[11px] text-cyan-300 hover:text-cyan-200">
              {t.jump === 'commission' ? 'open the commission form' : t.jump === 'rag-curation-system' ? 'try the curation demo' : 'see the interactive deep-dive'} <ArrowRight size={12} />
            </button>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="border-t hairline bg-ink-950/50 px-4 py-2.5" onClick={() => inputRef.current?.focus()}>
        {history.length > 0 && (
          <ul className="code mb-1.5 space-y-0.5" aria-live="polite">
            {history.map((l, i) => (
              <li key={i} className={l.kind === 'in' ? 'text-ink-400' : l.kind === 'err' ? 'text-rose-300' : 'text-emerald-300'}>
                {l.kind === 'in' ? <><span className="text-ink-600">$</span> {l.text}</> : l.text}
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={submit} className="flex items-center gap-2">
          <Terminal size={13} className="shrink-0 text-emerald-400" aria-hidden="true" />
          <label htmlFor="sys-cmd" className="sr-only">Console command</label>
          <input
            ref={inputRef}
            id="sys-cmd"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="try: inspect bizstack · ls · status · hire"
            autoComplete="off"
            spellCheck={false}
            className="code flex-1 bg-transparent text-ink-100 outline-none placeholder:text-ink-600"
          />
        </form>
      </div>
    </div>
  )
}
