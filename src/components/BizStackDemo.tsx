import { useState } from 'react'
import { Check, Copy, ExternalLink, Loader2, Wand2 } from 'lucide-react'
import { htmlToMarkdown } from '../lib/htmlToMarkdown'
import { WindowBar } from './ui'

export const BIZSTACK_URL = 'https://bizstack-api.deveshmehta1001.workers.dev/'

const SAMPLE = `<article>
  <h1>Release notes</h1>
  <p>BizStack converts <strong>messy HTML</strong> into clean,
  <em>LLM-ready</em> Markdown.</p>
  <ul>
    <li>Edge-native on Cloudflare Workers</li>
    <li>Pay-as-you-go credits</li>
  </ul>
  <pre><code class="language-bash">curl -X POST /convert</code></pre>
  <script>alert('stripped')</script>
</article>`

type Source = 'live' | 'local'

export default function BizStackDemo() {
  const [html, setHtml] = useState(SAMPLE)
  const [md, setMd] = useState('')
  const [source, setSource] = useState<Source | null>(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [copied, setCopied] = useState(false)

  const convert = async () => {
    if (!html.trim()) return
    setBusy(true)
    setNote('')
    const ctrl = new AbortController()
    const timer = window.setTimeout(() => ctrl.abort(), 6000)
    try {
      const res = await fetch(new URL('/convert', BIZSTACK_URL), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: `demo_${Date.now()}@temporary.com`, html }),
        signal: ctrl.signal,
      })
      const data = (await res.json()) as { markdown?: string; error?: string }
      if (!res.ok || data.error || typeof data.markdown !== 'string') throw new Error(data.error ?? `HTTP ${res.status}`)
      setMd(data.markdown)
      setSource('live')
    } catch (err) {
      setMd(htmlToMarkdown(html))
      setSource('local')
      setNote(err instanceof Error && err.name !== 'AbortError' ? err.message : 'live API unreachable')
    } finally {
      window.clearTimeout(timer)
      setBusy(false)
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(md)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div className="panel overflow-hidden">
      <WindowBar
        title="POST /convert"
        right={
          <a href={BIZSTACK_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-[11px] text-cyan-300 hover:text-cyan-200">
            live API <ExternalLink size={11} />
          </a>
        }
      />
      <div className="grid md:grid-cols-2">
        <div className="border-b hairline md:border-r md:border-b-0">
          <label htmlFor="bz-html" className="block px-4 pt-3 font-mono text-[11px] text-ink-500">input.html</label>
          <textarea
            id="bz-html"
            value={html}
            onChange={(e) => setHtml(e.target.value)}
            spellCheck={false}
            maxLength={200_000}
            className="code h-60 w-full resize-none bg-transparent px-4 py-2 text-ink-200 outline-none"
          />
        </div>
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-4 pt-3 font-mono text-[11px] text-ink-500">
            <span>output.md</span>
            {source && (
              <span className={source === 'live' ? 'text-emerald-300' : 'text-amber-300'} title={note}>
                {source === 'live' ? '● live API' : '● local preview'}
              </span>
            )}
          </div>
          <pre className="code h-60 overflow-auto px-4 py-2 whitespace-pre-wrap text-ink-200">
            {md || <span className="text-ink-600">// press Convert</span>}
          </pre>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t hairline p-3">
        <button className="btn btn-primary !py-1.5" onClick={convert} disabled={busy}>
          {busy ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />} Convert
        </button>
        <button className="btn btn-ghost !py-1.5" onClick={copy} disabled={!md}>
          {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
        </button>
        {source === 'local' && (
          <span className="text-xs text-ink-500">Live API unavailable from this browser — showing a deterministic local preview.</span>
        )}
      </div>
    </div>
  )
}
