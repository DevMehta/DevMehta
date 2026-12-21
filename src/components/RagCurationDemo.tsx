import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { AlertTriangle, Check, Copy, FileCode2, Info, ShieldCheck, Table2, Trash2 } from 'lucide-react'
import {
  RAG_CHUNK_CONFIG,
  RAG_ENGINE_VERSION,
  ragSamples,
  type RagAuditReport,
  type RagChunk,
  type RagSample,
  type RagStage,
} from '../data/ragDemo'
import { WindowBar } from './ui'

type InspectorTab = 'chunk' | 'audit' | 'removed'

const INSPECTOR_TABS: { id: InspectorTab; label: string }[] = [
  { id: 'chunk', label: 'Chunk' },
  { id: 'audit', label: 'Audit' },
  { id: 'removed', label: 'Removed' },
]

const MASK_TOKEN_RE = /(\[(?:EMAIL|SECRET|PHONE|IP)\])/g

function gradeTone(grade: RagAuditReport['grade']) {
  if (grade === 'ready') return 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
  if (grade === 'good') return 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300'
  if (grade === 'needs work') return 'border-amber-500/40 bg-amber-500/10 text-amber-300'
  return 'border-rose-500/40 bg-rose-500/10 text-rose-300'
}

function barColor(score: number) {
  if (score >= 90) return 'bg-emerald-400'
  if (score >= 75) return 'bg-cyan-400'
  if (score >= 50) return 'bg-amber-400'
  return 'bg-rose-400'
}

function formatPiiSummary(counts: Record<string, number>): string {
  const entries = Object.entries(counts).filter(([, n]) => n > 0)
  if (!entries.length) return '0 PII masked'
  return `${entries.map(([k, n]) => `${n} ${k}`).join(', ')} masked`
}

function maskBadgesInText(text: string): string[] {
  const found = new Set<string>()
  for (const match of text.matchAll(MASK_TOKEN_RE)) {
    found.add(match[1])
  }
  return Array.from(found)
}

function highlightMasks(text: string): ReactNode {
  const parts = text.split(MASK_TOKEN_RE)
  return parts.map((part, idx) =>
    /^\[(?:EMAIL|SECRET|PHONE|IP)\]$/.test(part) ? (
      <span
        key={idx}
        className="rounded border border-emerald-500/40 bg-emerald-500/15 px-1 py-0.5 text-emerald-200"
      >
        {part}
      </span>
    ) : (
      part
    ),
  )
}

function chunkBarTone(chunk: RagChunk) {
  if (chunk.metadata.oversized || chunk.metadata.tokenEstimate > RAG_CHUNK_CONFIG.maxTokens) return 'bg-rose-400'
  if (chunk.metadata.charCount < 100 && chunk.metadata.tokenEstimate <= 25) return 'bg-rose-400'
  if (chunk.metadata.charCount > RAG_CHUNK_CONFIG.size) return 'bg-amber-400'
  return 'bg-emerald-400'
}

function handleRovingKeyDown<T extends string>(
  e: KeyboardEvent<HTMLElement>,
  items: readonly T[],
  current: T,
  onSelect: (next: T) => void,
  refs: Record<string, HTMLButtonElement | null>,
) {
  const idx = items.indexOf(current)
  if (idx === -1) return
  let nextIdx = -1
  if (e.key === 'ArrowRight') nextIdx = (idx + 1) % items.length
  else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + items.length) % items.length
  else if (e.key === 'Home') nextIdx = 0
  else if (e.key === 'End') nextIdx = items.length - 1
  if (nextIdx === -1) return
  e.preventDefault()
  const nextId = items[nextIdx]
  onSelect(nextId)
  refs[nextId]?.focus()
}

function toDisplayJson(chunk: RagChunk) {
  return JSON.stringify(
    {
      id: chunk.id,
      content: chunk.content,
      metadata: {
        chunk_index: chunk.metadata.chunkIndex,
        chunk_count: chunk.metadata.chunkCount,
        heading_path: chunk.metadata.headingPath,
        section: chunk.metadata.section,
        has_code: chunk.metadata.hasCode,
        has_table: chunk.metadata.hasTable,
        oversized: chunk.metadata.oversized,
        char_count: chunk.metadata.charCount,
        word_count: chunk.metadata.wordCount,
        token_estimate: chunk.metadata.tokenEstimate,
        start_char: chunk.metadata.startChar,
        end_char: chunk.metadata.endChar,
        source: chunk.metadata.source,
        title: chunk.metadata.title,
      },
    },
    null,
    2,
  )
}

function scoreDeltaLabel(sample: RagSample) {
  const b = sample.before.audit.score
  const a = sample.after.audit.score
  return `${b}→${a}`
}

export default function RagCurationDemo() {
  const reduce = useReducedMotion()
  const idPrefix = useId()
  const sampleTabRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const viewTabRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const [sampleId, setSampleId] = useState<string>(ragSamples[0].id)
  const [stage, setStage] = useState<RagStage>('after')
  const [chunkIdx, setChunkIdx] = useState<number>(0)
  const [view, setView] = useState<InspectorTab>('chunk')
  const [copied, setCopied] = useState(false)

  const sample = useMemo(
    () => ragSamples.find((s) => s.id === sampleId) ?? ragSamples[0],
    [sampleId],
  )
  const snapshot = stage === 'before' ? sample.before : sample.after
  const safeChunkIdx = Math.min(chunkIdx, Math.max(0, snapshot.chunks.length - 1))
  const activeChunk = snapshot.chunks[safeChunkIdx]

  const warningsByChunkId = useMemo(() => {
    const map = new Map<string, typeof snapshot.audit.warnings>()
    for (const w of snapshot.audit.warnings) {
      for (const ex of w.examples) {
        const list = map.get(ex) ?? []
        list.push(w)
        map.set(ex, list)
      }
    }
    return map
  }, [snapshot.audit.warnings])

  const activeChunkWarnings = activeChunk ? warningsByChunkId.get(activeChunk.id) ?? [] : []
  const activeMasks = useMemo(() => (activeChunk ? maskBadgesInText(activeChunk.content) : []), [activeChunk])

  const selectSample = (nextId: string) => {
    setSampleId(nextId)
    setChunkIdx(0)
    setCopied(false)
    // Open the audit tab by default? Keep current view so comparisons feel steady.
  }

  const selectStage = (nextStage: RagStage) => {
    setStage(nextStage)
    setChunkIdx(0)
    setCopied(false)
  }

  const jumpToChunk = (exampleId: string) => {
    const found = snapshot.chunks.findIndex((c) => c.id === exampleId)
    if (found >= 0) {
      setChunkIdx(found)
      setView('chunk')
      setCopied(false)
    }
  }

  const copyChunkJson = async () => {
    if (!activeChunk) return
    try {
      await navigator.clipboard.writeText(toDisplayJson(activeChunk))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard unavailable */
    }
  }

  const sampleIds = useMemo(() => ragSamples.map((s) => s.id), [])
  const viewIds = useMemo(() => INSPECTOR_TABS.map((t) => t.id), [])
  const deltaChars = sample.after.charCount - sample.before.charCount

  return (
    <div className="panel overflow-hidden">
      <WindowBar
        title="curation-engine · offline snapshot"
        right={
          <span className="font-mono text-[11px] text-ink-400">
            v{RAG_ENGINE_VERSION} · precomputed
          </span>
        }
      />

      {/* Sample selector tablist */}
      <div
        className="flex gap-1 overflow-x-auto border-b hairline px-2 py-1.5"
        role="tablist"
        aria-label="Precomputed synthetic samples"
      >
        {ragSamples.map((s) => {
          const on = s.id === sample.id
          const regressed = s.after.audit.score < s.before.audit.score
          return (
            <button
              key={s.id}
              ref={(el) => {
                sampleTabRefs.current[s.id] = el
              }}
              id={`${idPrefix}-sample-tab-${s.id}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={`${idPrefix}-sample-panel`}
              tabIndex={on ? 0 : -1}
              onClick={() => selectSample(s.id)}
              onKeyDown={(e) => handleRovingKeyDown(e, sampleIds, sample.id, selectSample, sampleTabRefs.current)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors ${
                on ? 'bg-ink-800 text-white' : 'text-ink-400 hover:bg-ink-850 hover:text-ink-200'
              }`}
            >
              <span className="whitespace-nowrap">{s.label}</span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                  regressed ? 'bg-rose-500/15 text-rose-300' : 'bg-emerald-500/10 text-emerald-300'
                }`}
              >
                {scoreDeltaLabel(s)}
              </span>
            </button>
          )
        })}
      </div>

      {/* Stage toolbar + real engine summary */}
      <div
        id={`${idPrefix}-sample-panel`}
        role="tabpanel"
        aria-labelledby={`${idPrefix}-sample-tab-${sample.id}`}
      >
        <div className="flex flex-col gap-3 border-b hairline bg-ink-950/35 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="font-mono text-[11px] text-ink-400">
              samples/{sample.filename} · {sample.sourceBytes.toLocaleString()} B HTML
              {sample.focusedOn ? ` · focused on ${sample.focusedOn}` : ''}
            </p>
            <p className="mt-1 text-sm text-ink-200">{sample.summary}</p>
          </div>

          <div
            className="inline-flex shrink-0 self-start rounded-lg border hairline bg-ink-900/90 p-0.5 lg:self-center"
            role="group"
            aria-label="Pipeline stage"
          >
            <button
              type="button"
              aria-pressed={stage === 'before'}
              onClick={() => selectStage('before')}
              className={`rounded-md px-3 py-1 font-mono text-[11px] transition-colors ${
                stage === 'before' ? 'bg-ink-700 text-white' : 'text-ink-400 hover:text-ink-200'
              }`}
            >
              Before ({sample.before.audit.score})
            </button>
            <button
              type="button"
              aria-pressed={stage === 'after'}
              onClick={() => selectStage('after')}
              className={`rounded-md px-3 py-1 font-mono text-[11px] transition-colors ${
                stage === 'after' ? 'bg-emerald-400 text-ink-950 font-semibold' : 'text-ink-400 hover:text-ink-200'
              }`}
            >
              After ({sample.after.audit.score})
            </button>
          </div>
        </div>

        {/* Metrics ribbon */}
        <div className="flex flex-wrap items-center gap-2 border-b hairline px-4 py-2 font-mono text-[11px] text-ink-300">
          <span className={`rounded-full border px-2 py-0.5 ${gradeTone(snapshot.audit.grade)}`}>
            audit {snapshot.audit.score}/100 · {snapshot.audit.grade}
          </span>
          <span className="rounded-full border hairline bg-ink-900/60 px-2 py-0.5">
            {snapshot.charCount.toLocaleString()} chars
            {stage === 'after' && deltaChars !== 0 && (
              <span className="ml-1 text-ink-400">
                ({deltaChars > 0 ? `+${deltaChars}` : deltaChars})
              </span>
            )}
          </span>
          <span className="rounded-full border hairline bg-ink-900/60 px-2 py-0.5">
            {stage === 'after' ? `${sample.removed.length} removed` : 'raw html2md'}
          </span>
          <span className="rounded-full border hairline bg-ink-900/60 px-2 py-0.5">
            {stage === 'after' ? formatPiiSummary(sample.piiCounts) : 'PII unmasked'}
          </span>
          {snapshot.audit.heldBackBy && (
            <span className="rounded-full border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-amber-300">
              held back by {snapshot.audit.heldBackBy}
            </span>
          )}
        </div>

        {/* Main 2-column body */}
        <div className="grid grid-cols-1 md:grid-cols-[11rem_minmax(0,1fr)]">
          {/* Left: Chunk list */}
          <div className="min-w-0 border-b hairline md:border-r md:border-b-0">
            <div className="flex items-center justify-between border-b hairline px-3 py-2 font-mono text-[11px] text-ink-400">
              <span>{snapshot.chunks.length} chunks</span>
              <span>{RAG_CHUNK_CONFIG.size}/{RAG_CHUNK_CONFIG.overlap}</span>
            </div>
            <ul
              className="max-h-56 divide-y divide-line overflow-y-auto md:max-h-[420px]"
              aria-label={`${stage === 'before' ? 'Before' : 'After'} chunks`}
            >
              {snapshot.chunks.map((c, idx) => {
                const selected = idx === safeChunkIdx
                const chunkWarns = warningsByChunkId.get(c.id) ?? []
                const masks = maskBadgesInText(c.content)
                const widthPct = Math.min(100, Math.max(4, Math.round((c.metadata.charCount / RAG_CHUNK_CONFIG.size) * 100)))
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setChunkIdx(idx)
                        setView('chunk')
                        setCopied(false)
                      }}
                      className={`w-full px-3 py-2.5 text-left transition-colors ${
                        selected ? 'bg-ink-800/90 text-white' : 'text-ink-300 hover:bg-ink-850/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                        <span className={selected ? 'text-emerald-300' : 'text-ink-400'}>#{c.shortId}</span>
                        <span className="text-ink-400">
                          {c.metadata.charCount} ch · ≈{c.metadata.tokenEstimate}t
                        </span>
                      </div>
                      <p className={`mt-1 truncate text-xs ${c.metadata.headingPath ? 'text-ink-200' : 'italic text-amber-300'}`}>
                        {c.metadata.headingPath || 'No section heading'}
                      </p>
                      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-ink-800" aria-hidden="true">
                        <div className={`h-full ${chunkBarTone(c)}`} style={{ width: `${widthPct}%` }} />
                      </div>
                      {(c.metadata.hasCode || c.metadata.hasTable || chunkWarns.length > 0 || masks.length > 0) && (
                        <div className="mt-1.5 flex flex-wrap gap-1 font-mono text-[10px]">
                          {c.metadata.hasCode && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-ink-800 px-1.5 text-cyan-300">
                              <FileCode2 size={10} aria-hidden="true" /> code
                            </span>
                          )}
                          {c.metadata.hasTable && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-ink-800 px-1.5 text-cyan-300">
                              <Table2 size={10} aria-hidden="true" /> table
                            </span>
                          )}
                          {masks.map((m) => (
                            <span key={m} className="rounded bg-emerald-500/15 px-1.5 text-emerald-300">
                              {m}
                            </span>
                          ))}
                          {chunkWarns.length > 0 && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/15 px-1.5 text-amber-300">
                              <AlertTriangle size={10} aria-hidden="true" /> {chunkWarns.length}
                            </span>
                          )}
                        </div>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Right: Inspector pane */}
          <div className="flex min-w-0 flex-col">
            <div
              className="flex flex-wrap items-center justify-between gap-2 border-b hairline px-3 py-1.5"
              role="tablist"
              aria-label="Inspector views"
            >
              <div className="flex gap-1 overflow-x-auto">
                {INSPECTOR_TABS.map((tab) => {
                  const on = view === tab.id
                  const badge =
                    tab.id === 'audit'
                      ? snapshot.audit.warnings.length
                      : tab.id === 'removed'
                        ? sample.removed.length
                        : null
                  return (
                    <button
                      key={tab.id}
                      ref={(el) => {
                        viewTabRefs.current[tab.id] = el
                      }}
                      id={`${idPrefix}-view-tab-${tab.id}`}
                      type="button"
                      role="tab"
                      aria-selected={on}
                      aria-controls={`${idPrefix}-view-panel`}
                      tabIndex={on ? 0 : -1}
                      onClick={() => setView(tab.id)}
                      onKeyDown={(e) => handleRovingKeyDown(e, viewIds, view, setView, viewTabRefs.current)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        on ? 'bg-ink-800 text-white' : 'text-ink-400 hover:bg-ink-850 hover:text-ink-200'
                      }`}
                    >
                      {tab.label}
                      {badge !== null && (
                        <span
                          className={`rounded px-1 font-mono text-[10px] ${
                            tab.id === 'audit' && badge > 0
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-ink-900 text-ink-400'
                          }`}
                        >
                          {badge}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              {view === 'chunk' && activeChunk && (
                <button
                  type="button"
                  onClick={copyChunkJson}
                  className="btn btn-ghost shrink-0 !px-2.5 !py-1 !text-xs"
                >
                  {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? 'Copied' : 'Copy JSON'}
                </button>
              )}
            </div>

            <div
              id={`${idPrefix}-view-panel`}
              role="tabpanel"
              aria-labelledby={`${idPrefix}-view-tab-${view}`}
              className="min-h-[320px] flex-1 p-4"
            >
              <AnimatePresence mode="wait">
                {view === 'chunk' && activeChunk && (
                  <motion.div
                    key={`${sample.id}-${stage}-${activeChunk.id}`}
                    initial={reduce ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] text-ink-400">
                          chunk {activeChunk.metadata.chunkIndex + 1}/{activeChunk.metadata.chunkCount} · id{' '}
                          <span className="text-ink-200">{activeChunk.shortId}</span>
                        </p>
                        <p className={`mt-0.5 text-sm font-medium ${activeChunk.metadata.headingPath ? 'text-white' : 'italic text-amber-300'}`}>
                          {activeChunk.metadata.headingPath || 'No section heading (text precedes first H1)'}
                        </p>
                      </div>
                      <dl className="flex flex-wrap gap-2 font-mono text-[10px] text-ink-300">
                        <div className="rounded border hairline bg-ink-900/60 px-2 py-1">
                          <dt className="sr-only">Characters</dt>
                          <dd>{activeChunk.metadata.charCount} chars</dd>
                        </div>
                        <div className="rounded border hairline bg-ink-900/60 px-2 py-1">
                          <dt className="sr-only">Estimated tokens</dt>
                          <dd>≈{activeChunk.metadata.tokenEstimate} tokens</dd>
                        </div>
                        <div className="rounded border hairline bg-ink-900/60 px-2 py-1">
                          <dt className="sr-only">Character span</dt>
                          <dd>
                            {activeChunk.metadata.startChar}–{activeChunk.metadata.endChar}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {activeChunkWarnings.length > 0 && (
                      <div className="space-y-1.5 rounded-lg border border-amber-500/35 bg-amber-500/[0.07] p-3">
                        {activeChunkWarnings.map((w) => (
                          <div key={w.code} className="flex gap-2 text-xs leading-relaxed text-amber-100">
                            {w.severity === 'warning' ? (
                              <AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-300" aria-hidden="true" />
                            ) : (
                              <Info size={14} className="mt-0.5 shrink-0 text-cyan-300" aria-hidden="true" />
                            )}
                            <div>
                              <span className="mr-1.5 font-mono text-[10px] uppercase tracking-wider text-amber-300">
                                {w.code}
                              </span>
                              <span>{w.message}</span>
                            </div>
                          </div>
                        ))}
                        {stage === 'after' && sample.actionNote && (
                          <p className="border-t border-amber-500/20 pt-2 text-xs text-ink-200">
                            <span className="mr-1.5 font-mono text-[10px] uppercase text-cyan-300">Engine check</span>
                            {sample.actionNote}
                          </p>
                        )}
                      </div>
                    )}

                    <pre
                      tabIndex={0}
                      aria-label={`Chunk ${activeChunk.shortId} content`}
                      className="code max-h-64 overflow-auto whitespace-pre-wrap rounded-lg border hairline bg-ink-950/70 p-3 text-[12px] text-ink-200"
                    >
                      {highlightMasks(activeChunk.content)}
                    </pre>

                    {activeMasks.length > 0 && (
                      <p className="flex items-center gap-1.5 text-xs text-emerald-300">
                        <ShieldCheck size={13} aria-hidden="true" />
                        Pattern-based redaction applied ({activeMasks.join(', ')}). Human review is still recommended.
                      </p>
                    )}
                  </motion.div>
                )}

                {view === 'audit' && (
                  <motion.div
                    key={`${sample.id}-${stage}-audit`}
                    initial={reduce ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border hairline bg-ink-950/50 p-3">
                      <div>
                        <p className="font-mono text-[11px] text-ink-400">
                          RAG quality score ({stage === 'before' ? 'raw html2md' : 'cleaned + scrubbed'})
                        </p>
                        <p className="mt-0.5 flex items-baseline gap-2">
                          <span className="font-display text-2xl font-semibold text-white">
                            {snapshot.audit.score}
                          </span>
                          <span className="font-mono text-xs text-ink-400">/ 100</span>
                          <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${gradeTone(snapshot.audit.grade)}`}>
                            {snapshot.audit.grade}
                          </span>
                        </p>
                      </div>
                      <div className="text-left font-mono text-[11px] text-ink-400 sm:text-right">
                        <p>weighted mean: <span className="text-ink-200">{snapshot.audit.weightedMean.toFixed(1)}</span></p>
                        {snapshot.audit.heldBackBy ? (
                          <p className="text-amber-300">weakest-link cap: {snapshot.audit.heldBackBy}</p>
                        ) : (
                          <p className="text-emerald-300">no weakest-link cap</p>
                        )}
                      </div>
                    </div>

                    <ul className="grid gap-2.5 sm:grid-cols-2" aria-label="Audit component scores">
                      {snapshot.audit.components.map((c) => (
                        <li key={c.name} className="rounded-md border hairline bg-ink-900/40 p-2.5">
                          <div className="flex items-center justify-between font-mono text-[11px]">
                            <span className="text-ink-200">
                              {c.label} <span className="text-ink-400">({c.weight}%)</span>
                            </span>
                            <span className="text-white">{c.score}</span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-800" aria-hidden="true">
                            <div className={`h-full ${barColor(c.score)}`} style={{ width: `${c.score}%` }} />
                          </div>
                          <p className="mt-1.5 text-[11px] leading-snug text-ink-400">{c.detail}</p>
                        </li>
                      ))}
                    </ul>

                    {snapshot.audit.warnings.length > 0 ? (
                      <div className="space-y-2">
                        <p className="font-mono text-[11px] uppercase tracking-wider text-ink-400">
                          Actionable findings
                        </p>
                        <ul className="space-y-2">
                          {snapshot.audit.warnings.map((w) => (
                            <li
                              key={w.code}
                              className="rounded-lg border hairline bg-ink-950/60 p-3 text-xs leading-relaxed text-ink-200"
                            >
                              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                                <span
                                  className={`rounded px-1.5 py-0.5 uppercase ${
                                    w.severity === 'warning'
                                      ? 'bg-amber-500/20 text-amber-300'
                                      : 'bg-cyan-500/15 text-cyan-300'
                                  }`}
                                >
                                  {w.severity}
                                </span>
                                <span className="text-ink-300">{w.code}</span>
                                <span className="text-ink-400">
                                  {w.count} chunk{w.count === 1 ? '' : 's'} ({Math.round(w.share * 100)}%)
                                </span>
                              </div>
                              <p className="mt-1.5">{w.message}</p>
                              {w.examples.length > 0 && (
                                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                  <span className="font-mono text-[10px] text-ink-400">inspect:</span>
                                  {w.examples.map((ex) => (
                                    <button
                                      key={ex}
                                      type="button"
                                      onClick={() => jumpToChunk(ex)}
                                      className="rounded border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200 hover:border-cyan-400 hover:text-white"
                                    >
                                      chunk #{ex.split('-').pop()}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </li>
                          ))}
                        </ul>
                        {stage === 'after' && sample.actionNote && (
                          <p className="rounded-lg border border-cyan-500/30 bg-cyan-500/[0.06] p-3 text-xs leading-relaxed text-ink-200">
                            <span className="mr-1.5 font-mono text-[10px] uppercase text-cyan-300">Engine check</span>
                            {sample.actionNote}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/[0.06] p-3 text-xs text-emerald-200">
                        <Check size={14} aria-hidden="true" />
                        No audit warnings reported for this {stage === 'before' ? 'raw' : 'curated'} chunk set.
                      </p>
                    )}
                  </motion.div>
                )}

                {view === 'removed' && (
                  <motion.div
                    key={`${sample.id}-removed`}
                    initial={reduce ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="space-y-3"
                  >
                    <p className="font-mono text-[11px] text-ink-400">
                      clean_html() report for samples/{sample.filename}
                      {sample.focusedOn ? ` · kept ${sample.focusedOn}` : ''}
                    </p>
                    {sample.removed.length > 0 ? (
                      <ul className="space-y-2">
                        {sample.removed.map((r, i) => (
                          <li key={`${r.tag}-${i}`} className="rounded-lg border hairline bg-ink-950/60 p-3">
                            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                              <span className="inline-flex items-center gap-1 rounded bg-rose-500/15 px-1.5 py-0.5 text-rose-300">
                                <Trash2 size={11} aria-hidden="true" /> &lt;{r.tag}&gt;
                              </span>
                              <span className="text-ink-200">{r.reason}</span>
                              {r.detail && <span className="text-ink-400">({r.detail})</span>}
                            </div>
                            {r.preview && (
                              <p className="mt-1.5 font-mono text-[11px] text-ink-400">
                                “{r.preview}”
                              </p>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="rounded-lg border hairline bg-ink-950/60 p-3 text-xs leading-relaxed text-ink-300">
                        <p>No HTML chrome blocks were removed from this sample.</p>
                        <p className="mt-1 text-emerald-300">
                          Curation still updated the document via PII scrubbing: {formatPiiSummary(sample.piiCounts)}.
                        </p>
                      </div>
                    )}
                    <p className="text-xs text-ink-400">
                      Quality check: {sample.qualityReasons.length === 0 ? 'passed' : sample.qualityReasons.join(', ')} ({sample.qualityWords} prose words counted outside code and tables).
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Explicit precomputed disclosure */}
      <div className="border-t hairline bg-ink-950/50 px-4 py-2.5 text-xs text-ink-400">
        Precomputed offline from synthetic repo samples with <span className="font-mono text-ink-300">curation-engine v{RAG_ENGINE_VERSION}</span> (size {RAG_CHUNK_CONFIG.size}, overlap {RAG_CHUNK_CONFIG.overlap}, max {RAG_CHUNK_CONFIG.maxTokens} tokens). The demo runs without a backend or uploads. The audit evaluates chunk quality.
      </div>
    </div>
  )
}
