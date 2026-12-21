import { lazy, Suspense, useRef, type ReactNode } from 'react'
import { motion, useInView } from 'framer-motion'
import { ExternalLink } from 'lucide-react'
import { Section } from './ui'
import MigrationSimulator from './MigrationSimulator'
import ClipAgentStepper from './ClipAgentStepper'
import BizStackDemo, { BIZSTACK_URL } from './BizStackDemo'
const RagCurationDemo = lazy(() => import('./RagCurationDemo'))

function CurationPreview() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '320px' })
  const placeholder = <p className="panel min-h-32 p-5 text-sm text-ink-300">Preparing the sample inspector…</p>
  return (
    <div ref={ref}>
      {inView ? <Suspense fallback={placeholder}><RagCurationDemo /></Suspense> : placeholder}
    </div>
  )
}

function System({ id, index, title, kicker, metrics, stack, body, link, children }: {
  id?: string
  index: string
  title: string
  kicker: string
  metrics: { value: string; label: string }[]
  stack: string[]
  body: ReactNode
  link?: { href: string; label: string }
  children: ReactNode
}) {
  return (
    <motion.article
      id={id}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.5 }}
      className="grid scroll-mt-24 gap-8 border-t hairline pt-12 lg:grid-cols-[1fr_1.55fr]"
    >
      <div>
        <p className="font-mono text-xs text-ink-400">{index}</p>
        <h3 className="mt-2 text-2xl font-semibold text-white">{title}</h3>
        <p className="mt-1 text-sm text-emerald-300">{kicker}</p>
        <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-ink-300">{body}</div>
        <dl className="mt-6 grid grid-cols-2 gap-3">
          {metrics.map((m) => (
            <div key={m.label} className="rounded-lg border hairline p-3">
              <dt className="sr-only">{m.label}</dt>
              <dd className="font-display text-xl font-semibold text-white">{m.value}</dd>
              <dd className="mt-0.5 text-xs text-ink-400">{m.label}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 flex flex-wrap gap-1.5">
          {stack.map((t) => <span key={t} className="chip">{t}</span>)}
        </div>
        {link && (
          <a href={link.href} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-1.5 text-sm text-cyan-300 hover:text-cyan-200">
            {link.label} <ExternalLink size={13} />
          </a>
        )}
      </div>
      <div className="min-w-0">{children}</div>
    </motion.article>
  )
}

export default function Systems() {
  return (
    <Section
      id="systems"
      eyebrow="Flagship systems"
      title="Systems that keep running when things go wrong"
      intro="Explore four systems through interactive examples of how they work."
    >
      <div className="space-y-16">
        <System
          id="rag-curation-system"
          index="01 / open-source data preparation"
          title="RAG Curation Engine"
          kicker="Creator and maintainer"
          metrics={[
            { value: '0', label: 'runtime dependencies' },
            { value: 'Local', label: 'processing without a model API' },
          ]}
          stack={['Python standard library', 'JSONL', 'Apache-2.0']}
          link={{ href: 'https://github.com/DevMehta/RAG-Curation-Engine', label: 'RAG Curation Engine on GitHub' }}
          body={
            <>
              <p>I built this toolkit to prepare messy documents, chat logs, and tables for retrieval and fine-tuning. It removes page clutter, deduplicates inputs, masks common sensitive patterns, and exports chunks you can inspect before indexing.</p>
              <p>Explore the sample on the right to trace the source through cleanup, chunking, and the readiness audit.</p>
            </>
          }
        >
          <CurationPreview />
        </System>

        <System
          index="02 / financial data migration"
          title="QBO → Xero Migration Engine"
          kicker="Client platform · Protonshub Technologies"
          metrics={[
            { value: '~80%', label: 'less manual accounting effort' },
            { value: '3', label: 'junior engineers led on extensions' },
          ]}
          stack={['Flask', 'React', 'Docker', 'Redis', 'AWS RDS', 'OAuth2']}
          body={
            <>
              <p>Independently designed and built a secure platform migrating a client’s financial records from QuickBooks Online to Xero, then led three junior engineers extending it to other accounting systems.</p>
              <p>The core is a generalized retry layer: refresh on 401, exponential backoff on 429, idempotency keys and checkpointed, resumable jobs. These help migrations recover from failures without restarting the run.</p>
            </>
          }
        >
          <MigrationSimulator />
        </System>

        <System
          index="03 / local AI media pipeline"
          title="ClipAgent"
          kicker="Long-form video → published Shorts, fully local"
          metrics={[
            { value: '5', label: 'automated pipeline stages' },
            { value: 'Local', label: 'GPU inference, no paid LLM API' },
          ]}
          stack={['Python', 'faster-whisper', 'pyannote', 'Ollama / Mistral', 'FFmpeg', 'Google APIs']}
          body={
            <>
              <p>Downloads YouTube videos, produces word-level transcripts with speaker diarization, and has a local LLM score every segment for hook strength and value with deterministic, reproducible settings.</p>
              <p>Clips are cut on sentence boundaries, reframed to 9:16 with rendered subtitles, then uploaded to YouTube and Facebook automatically.</p>
            </>
          }
        >
          <ClipAgentStepper />
        </System>

        <System
          index="04 / edge-native SaaS"
          title="BizStack API"
          kicker="HTML → Markdown for LLM ingestion"
          metrics={[
            { value: '100 / min', label: '1,000 / hr rate limit' },
            { value: '5 MB', label: 'payload cap · Polar credits' },
          ]}
          stack={['Cloudflare Workers', 'REST', 'Polar', 'Rate limiting']}
          link={{ href: BIZSTACK_URL, label: 'Open the live API' }}
          body={
            <>
              <p>A deployed, paid conversion API on Cloudflare Workers: input sanitization, per-minute and per-hour rate limits, a 5 MB payload cap, and a pay-as-you-go credit system with purchases through Polar.</p>
              <p>The box on the right calls the live endpoint; if your browser can’t reach it, a local converter renders a preview instead.</p>
            </>
          }
        >
          <BizStackDemo />
        </System>
      </div>
    </Section>
  )
}
