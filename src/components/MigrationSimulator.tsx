import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react'
import { WindowBar } from './ui'

type Tone = 'info' | 'ok' | 'warn' | 'err'
interface Step {
  log: string
  tone: Tone
  /** batches committed (checkpoint) */
  checkpoint: number
  token: number
  backoffMs?: number
  keys: string[]
  phase: string
  explain: string
}

const TOTAL = 6
const k = (n: number) => `idem-inv-00${n}`

const steps: Step[] = [
  { log: 'job#4471 start · load checkpoint → 0/6 batches', tone: 'info', checkpoint: 0, token: 1, keys: [], phase: 'boot', explain: 'Every migration job persists a checkpoint so it can resume from the last committed batch.' },
  { log: `POST /Invoices batch 1  Idempotency-Key: ${k(1)} → 200`, tone: 'ok', checkpoint: 1, token: 1, keys: [k(1)], phase: 'sync', explain: 'Each batch carries a deterministic idempotency key derived from the source record IDs.' },
  { log: `POST /Invoices batch 2  Idempotency-Key: ${k(2)} → 200`, tone: 'ok', checkpoint: 2, token: 1, keys: [k(1), k(2)], phase: 'sync', explain: 'Checkpoint advances only after the target API confirms the write.' },
  { log: 'POST /Invoices batch 3 → 401 Unauthorized (access token expired)', tone: 'err', checkpoint: 2, token: 1, keys: [k(1), k(2)], phase: 'auth', explain: 'OAuth2 access tokens expire mid-run on long migrations. A 401 is treated as recoverable, not fatal.' },
  { log: 'POST /oauth2/token grant_type=refresh_token → 200 · token v2 stored', tone: 'info', checkpoint: 2, token: 2, keys: [k(1), k(2)], phase: 'auth', explain: 'Refresh the access token with the stored refresh token, persist it, then replay the failed request.' },
  { log: `retry batch 3  Idempotency-Key: ${k(3)} → 200`, tone: 'ok', checkpoint: 3, token: 2, keys: [k(1), k(2), k(3)], phase: 'sync', explain: 'Same key, new token: the request is replayed transparently.' },
  { log: 'POST /Invoices batch 4 → 429 Too Many Requests · backoff 1s', tone: 'warn', checkpoint: 3, token: 2, backoffMs: 1000, keys: [k(1), k(2), k(3)], phase: 'throttle', explain: 'Rate limit hit. Back off exponentially (honouring Retry-After when present).' },
  { log: 'retry batch 4 → 429 · backoff 2s', tone: 'warn', checkpoint: 3, token: 2, backoffMs: 2000, keys: [k(1), k(2), k(3)], phase: 'throttle', explain: 'Delay doubles each attempt, with jitter, up to a cap.' },
  { log: `retry batch 4  Idempotency-Key: ${k(4)} → 200`, tone: 'ok', checkpoint: 4, token: 2, keys: [k(1), k(2), k(3), k(4)], phase: 'sync', explain: 'Throughput recovers without operator intervention.' },
  { log: 'POST /Invoices batch 5 … connection reset. Worker container restarted', tone: 'err', checkpoint: 4, token: 2, keys: [k(1), k(2), k(3), k(4)], phase: 'crash', explain: 'Worst case: the write may or may not have landed on the target before the crash.' },
  { log: 'job#4471 resume · checkpoint 4/6 → re-send batch 5', tone: 'info', checkpoint: 4, token: 2, keys: [k(1), k(2), k(3), k(4)], phase: 'resume', explain: 'The job restarts from the last checkpoint instead of from zero.' },
  { log: `POST batch 5  Idempotency-Key: ${k(5)} → 200 (replayed, no duplicate)`, tone: 'ok', checkpoint: 5, token: 2, keys: [k(1), k(2), k(3), k(4), k(5)], phase: 'sync', explain: 'Because the key is identical, a write that already landed is not duplicated in the ledger.' },
  { log: `POST batch 6  Idempotency-Key: ${k(6)} → 200 · job complete ✓`, tone: 'ok', checkpoint: 6, token: 2, keys: [k(1), k(2), k(3), k(4), k(5), k(6)], phase: 'done', explain: '6/6 batches, zero duplicates, zero manual restarts.' },
]

const toneCls: Record<Tone, string> = {
  info: 'text-cyan-300',
  ok: 'text-emerald-300',
  warn: 'text-amber-300',
  err: 'text-rose-300',
}

export default function MigrationSimulator() {
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const logRef = useRef<HTMLOListElement>(null)
  const s = steps[i]
  const done = i === steps.length - 1

  useEffect(() => {
    if (!playing) return
    if (done) {
      setPlaying(false)
      return
    }
    const t = window.setTimeout(() => setI((n) => n + 1), s.backoffMs ? 900 + s.backoffMs / 2 : 1100)
    return () => window.clearTimeout(t)
  }, [playing, i, done, s.backoffMs])

  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [i])

  const reset = () => {
    setPlaying(false)
    setI(0)
  }

  return (
    <div className="panel overflow-hidden">
      <WindowBar
        title="migration-engine · resilient job simulator"
        right={<span className="font-mono text-[11px] text-ink-500">step {i + 1}/{steps.length}</span>}
      />
      <div className="grid gap-0 md:grid-cols-[1.3fr_1fr]">
        <div className="border-b hairline md:border-r md:border-b-0">
          <ol ref={logRef} className="code h-64 overflow-y-auto p-4" aria-live="polite">
            {steps.slice(0, i + 1).map((st, n) => (
              <motion.li key={n} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="flex gap-2">
                <span className="shrink-0 text-ink-600">{String(n).padStart(2, '0')}</span>
                <span className={toneCls[st.tone]}>{st.log}</span>
              </motion.li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center gap-2 border-t hairline p-3">
            <button className="btn btn-primary !py-1.5" onClick={() => (done ? reset() : setPlaying((p) => !p))}>
              {playing ? <Pause size={14} /> : <Play size={14} />} {playing ? 'Pause' : done ? 'Replay' : 'Play'}
            </button>
            <button className="btn btn-ghost !py-1.5" disabled={done || playing} onClick={() => setI((n) => Math.min(n + 1, steps.length - 1))}>
              <SkipForward size={14} /> Step
            </button>
            <button className="btn btn-ghost !py-1.5" onClick={reset}>
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>

        <div className="space-y-4 p-4">
          <div>
            <div className="mb-1.5 flex justify-between font-mono text-[11px] text-ink-400">
              <span>checkpoint</span>
              <span>{s.checkpoint}/{TOTAL} batches</span>
            </div>
            <div className="grid grid-cols-6 gap-1">
              {Array.from({ length: TOTAL }, (_, n) => (
                <div
                  key={n}
                  className={`h-2 rounded-sm transition-colors ${
                    n < s.checkpoint ? 'bg-emerald-400' : n === s.checkpoint && !done ? (s.tone === 'err' ? 'bg-rose-400/70' : s.tone === 'warn' ? 'bg-amber-400/70' : 'bg-cyan-400/40') : 'bg-ink-700'
                  }`}
                />
              ))}
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-2 font-mono text-[11px]">
            <div className="rounded-md border hairline p-2">
              <dt className="text-ink-500">access token</dt>
              <dd className={s.phase === 'auth' && s.token === 1 ? 'text-rose-300' : 'text-ink-200'}>v{s.token}{s.phase === 'auth' && s.token === 1 ? ' · expired' : ' · valid'}</dd>
            </div>
            <div className="rounded-md border hairline p-2">
              <dt className="text-ink-500">backoff</dt>
              <dd className={s.backoffMs ? 'text-amber-300' : 'text-ink-200'}>{s.backoffMs ? `${s.backoffMs / 1000}s · 2^n + jitter` : 'None'}</dd>
            </div>
            <div className="col-span-2 rounded-md border hairline p-2">
              <dt className="text-ink-500">idempotency keys committed</dt>
              <dd className="mt-1 flex flex-wrap gap-1">
                {s.keys.length ? s.keys.map((key) => <span key={key} className="rounded bg-ink-800 px-1.5 text-emerald-300">{key.slice(-3)}</span>) : <span className="text-ink-500">none</span>}
              </dd>
            </div>
          </dl>

          <motion.p key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm leading-relaxed text-ink-300">
            <span className="mr-1.5 rounded border hairline px-1.5 py-0.5 font-mono text-[10px] uppercase text-ink-400">{s.phase}</span>
            {s.explain}
          </motion.p>
        </div>
      </div>
    </div>
  )
}
