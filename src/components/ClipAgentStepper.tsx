import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AudioLines, ChevronLeft, ChevronRight, Crop, Download, Sparkles, Upload } from 'lucide-react'
import { WindowBar } from './ui'

const stages = [
  { id: 'ingest', label: 'Ingest', icon: Download, tool: 'YouTube download · FFmpeg', desc: 'Download the long-form video, extract a 16 kHz mono audio track, and probe streams with FFmpeg.' },
  { id: 'diarize', label: 'Diarize', icon: AudioLines, tool: 'faster-whisper · pyannote', desc: 'GPU transcription with word-level timestamps, merged with pyannote speaker turns.' },
  { id: 'score', label: 'LLM Hook Score', icon: Sparkles, tool: 'Ollama · Mistral (local)', desc: 'A local LLM scores each candidate segment for hook strength and standalone value — deterministic settings for reproducible picks.' },
  { id: 'crop', label: '9:16 Crop & Subtitles', icon: Crop, tool: 'FFmpeg filters', desc: 'Cut on sentence boundaries, reframe 16:9 → 9:16 around the active speaker, burn in word-timed subtitles.' },
  { id: 'publish', label: 'Auto-Publish', icon: Upload, tool: 'YouTube & Facebook upload APIs', desc: 'Upload finished Shorts / Reels to YouTube and Facebook with generated titles and metadata.' },
] as const

const transcript = [
  { spk: 'S1', t: '00:41.2', text: 'Most teams over-engineer their first agent.' },
  { spk: 'S2', t: '00:44.8', text: 'So what would you build instead?' },
  { spk: 'S1', t: '00:46.1', text: 'One loop, one tool, and a really good eval set.' },
  { spk: 'S2', t: '00:51.0', text: 'That sounds almost too simple.' },
]

const segments = [
  { range: '00:41–01:02', hook: 0.91, value: 0.84, pick: true },
  { range: '07:13–07:40', hook: 0.62, value: 0.71, pick: false },
  { range: '12:05–12:31', hook: 0.87, value: 0.79, pick: true },
  { range: '19:48–20:10', hook: 0.38, value: 0.55, pick: false },
]

function Visual({ id }: { id: (typeof stages)[number]['id'] }) {
  switch (id) {
    case 'ingest':
      return (
        <div className="code space-y-1 text-ink-300">
          <p><span className="text-cyan-300">$</span> clipagent run --url https://youtu.be/…</p>
          <p className="text-ink-500">[ingest] title: "Building agents that actually ship" · 42:17</p>
          <p className="text-ink-500">[ingest] video: h264 1920x1080 30fps · audio: aac 48k</p>
          <p className="text-ink-500">[ingest] ffmpeg -ac 1 -ar 16000 audio.wav</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-800">
            <motion.div className="h-full bg-cyan-400" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 1.4 }} />
          </div>
        </div>
      )
    case 'diarize':
      return (
        <div className="space-y-2">
          <div className="flex h-10 items-center gap-[2px]" aria-hidden="true">
            {Array.from({ length: 64 }, (_, n) => (
              <span key={n} className={`w-full rounded-sm ${n % 16 < 9 ? 'bg-emerald-400/70' : 'bg-cyan-400/70'}`} style={{ height: `${20 + Math.abs(Math.sin(n * 1.7)) * 80}%` }} />
            ))}
          </div>
          {transcript.map((l, n) => (
            <motion.p key={n} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: n * 0.12 }} className="code flex gap-2">
              <span className={l.spk === 'S1' ? 'text-emerald-300' : 'text-cyan-300'}>{l.spk}</span>
              <span className="text-ink-600">{l.t}</span>
              <span className="text-ink-200">{l.text}</span>
            </motion.p>
          ))}
        </div>
      )
    case 'score':
      return (
        <div className="space-y-2">
          {segments.map((s, n) => (
            <div key={n} className={`rounded-md border p-2 ${s.pick ? 'border-emerald-500/40 bg-emerald-500/5' : 'hairline'}`}>
              <div className="mb-1 flex justify-between font-mono text-[11px]">
                <span className="text-ink-300">{s.range}</span>
                <span className={s.pick ? 'text-emerald-300' : 'text-ink-500'}>{s.pick ? 'selected' : 'skipped'}</span>
              </div>
              {(['hook', 'value'] as const).map((key) => (
                <div key={key} className="flex items-center gap-2 font-mono text-[10px] text-ink-500">
                  <span className="w-9">{key}</span>
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-ink-800">
                    <motion.div className={key === 'hook' ? 'h-full bg-emerald-400' : 'h-full bg-cyan-400'} initial={{ width: 0 }} animate={{ width: `${s[key] * 100}%` }} transition={{ delay: n * 0.1 }} />
                  </div>
                  <span className="w-7 text-right">{s[key].toFixed(2)}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )
    case 'crop':
      return (
        <div className="flex items-center justify-center gap-6">
          <div className="relative aspect-video w-56 overflow-hidden rounded-md border hairline bg-gradient-to-br from-ink-800 to-ink-900">
            <span className="absolute left-[38%] top-[30%] h-10 w-10 rounded-full bg-ink-600" />
            <span className="absolute left-[34%] top-[58%] h-14 w-16 rounded-t-3xl bg-ink-600" />
            <motion.div
              className="absolute top-0 h-full border-2 border-emerald-400 bg-emerald-400/5"
              style={{ width: '31.6%' }}
              initial={{ left: '5%' }}
              animate={{ left: '30%' }}
              transition={{ duration: 1.2, ease: 'easeInOut' }}
            />
          </div>
          <div className="relative aspect-[9/16] w-24 overflow-hidden rounded-md border border-emerald-500/40 bg-gradient-to-b from-ink-800 to-ink-900">
            <span className="absolute left-1/2 top-[30%] h-8 w-8 -translate-x-1/2 rounded-full bg-ink-600" />
            <span className="absolute left-1/2 top-[45%] h-12 w-14 -translate-x-1/2 rounded-t-3xl bg-ink-600" />
            <p className="absolute inset-x-1 bottom-6 text-center font-display text-[9px] font-bold leading-tight text-white">
              one loop, one tool, <span className="text-emerald-300">a really good eval set</span>
            </p>
          </div>
        </div>
      )
    case 'publish':
      return (
        <div className="space-y-2 font-mono text-[11px]">
          {['YouTube Shorts', 'Facebook Reels'].map((p, n) => (
            <div key={p} className="rounded-md border hairline p-2">
              <div className="flex justify-between text-ink-300">
                <span>{p}</span>
                <span className="text-emerald-300">2 clips</span>
              </div>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-ink-800">
                <motion.div className="h-full bg-emerald-400" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 1, delay: n * 0.3 }} />
              </div>
            </div>
          ))}
          <p className="text-ink-500">title: "Stop over-engineering your first agent" · #shorts</p>
          <p className="text-emerald-300">✓ published · local GPU inference · no paid LLM API calls</p>
        </div>
      )
  }
}

export default function ClipAgentStepper() {
  const [i, setI] = useState(0)
  const s = stages[i]
  return (
    <div className="panel overflow-hidden">
      <WindowBar title="clipagent · pipeline" right={<span className="font-mono text-[11px] text-ink-500">100% local inference</span>} />
      <div className="grid md:grid-cols-[220px_1fr]">
        <ol className="flex gap-1 overflow-x-auto border-b hairline p-2 md:flex-col md:border-r md:border-b-0">
          {stages.map((st, n) => {
            const Icon = st.icon
            return (
              <li key={st.id} className="shrink-0">
                <button
                  onClick={() => setI(n)}
                  aria-current={n === i ? 'step' : undefined}
                  className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm transition-colors ${
                    n === i ? 'bg-ink-800 text-white' : n < i ? 'text-emerald-300/80 hover:bg-ink-850' : 'text-ink-400 hover:bg-ink-850'
                  }`}
                >
                  <span className={`flex h-6 w-6 items-center justify-center rounded-md border ${n === i ? 'border-emerald-400/60 text-emerald-300' : 'hairline'}`}>
                    <Icon size={13} />
                  </span>
                  <span className="whitespace-nowrap">{st.label}</span>
                </button>
              </li>
            )
          })}
        </ol>
        <div className="flex min-h-72 flex-col p-4">
          <div className="mb-4">
            <p className="font-mono text-[11px] text-ink-500">stage {i + 1}/5 · {s.tool}</p>
            <p className="mt-1 text-sm text-ink-300">{s.desc}</p>
          </div>
          <div className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div key={s.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                <Visual id={s.id} />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-4 flex justify-between">
            <button className="btn btn-ghost !py-1.5" disabled={i === 0} onClick={() => setI(i - 1)}><ChevronLeft size={14} /> Prev</button>
            <button className="btn btn-primary !py-1.5" onClick={() => setI((i + 1) % stages.length)}>{i === stages.length - 1 ? 'Restart' : 'Next stage'} <ChevronRight size={14} /></button>
          </div>
        </div>
      </div>
    </div>
  )
}
