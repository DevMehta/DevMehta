import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarClock, Check, ClipboardCopy, Info, Loader2, Lock, Mail, Send, ShieldCheck, Unlock } from 'lucide-react'
import { budgetRules, minimumsSummary, qualifies, site, type Engagement } from '../config/site'
import { Section } from './ui'

declare global {
  interface Window {
    turnstile?: { render: (el: HTMLElement, opts: { sitekey: string; theme?: string; callback: (t: string) => void; 'expired-callback'?: () => void }) => string; reset: (id?: string) => void }
  }
}

const projectTypes = ['AI / LLM pipeline or agent', 'LLM evaluation & QA', 'Full stack web app', 'API / backend & integrations', 'Data migration & automation', 'Computer vision', 'Game / AR / WebGL', 'Other']
const timelines = ['ASAP (< 2 weeks)', '2–4 weeks', '1–3 months', '3+ months', 'Ongoing / retainer']

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'error'; message: string }

function formatAmount(e: Engagement, n: number) {
  return `${budgetRules[e].symbol}${n.toLocaleString(e === 'fixed_inr' ? 'en-IN' : 'en-US')}`
}

function useTurnstile(siteKey: string, enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  const [token, setToken] = useState('')
  const widgetId = useRef<string | null>(null)
  useEffect(() => {
    if (!siteKey || !enabled || !ref.current) return
    const render = () => {
      if (!window.turnstile || !ref.current || widgetId.current) return
      widgetId.current = window.turnstile.render(ref.current, { sitekey: siteKey, theme: 'dark', callback: setToken, 'expired-callback': () => setToken('') })
    }
    if (window.turnstile) render()
    else if (!document.querySelector('script[data-turnstile]')) {
      const s = document.createElement('script')
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      s.async = true
      s.dataset.turnstile = '1'
      s.onload = render
      document.head.appendChild(s)
    }
  }, [siteKey, enabled])
  const reset = () => {
    setToken('')
    if (widgetId.current) window.turnstile?.reset(widgetId.current)
  }
  return { ref, token, reset }
}

export default function Inquiry() {
  const uid = useId()
  const [engagement, setEngagement] = useState<Engagement>('hourly_usd')
  const [raw, setRaw] = useState('')
  const [form, setForm] = useState({ name: '', email: '', company: '', projectType: projectTypes[0], timeline: timelines[1], scope: '', website: '' })
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [copied, setCopied] = useState(false)

  const amount = raw.trim() === '' ? NaN : Number(raw)
  const rule = budgetRules[engagement]
  const unlocked = qualifies(engagement, amount)
  const hasValue = raw.trim() !== ''
  const endpoint = site.inquiryEndpoint
  const turnstile = useTurnstile(site.turnstileSiteKey, unlocked && !!endpoint)

  const brief = useMemo(() => {
    const budget = Number.isFinite(amount) ? `${formatAmount(engagement, amount)} ${rule.unit}` : 'Not provided'
    return [
      `Project inquiry for ${site.name}`,
      '',
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      `Company: ${form.company || 'Not provided'}`,
      `Engagement: ${rule.label}`,
      `Budget: ${budget}`,
      `Project type: ${form.projectType}`,
      `Timeline: ${form.timeline}`,
      '',
      'Scope:',
      form.scope,
    ].join('\n')
  }, [form, amount, engagement, rule])

  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(`Project inquiry: ${form.projectType}${form.company ? ` · ${form.company}` : ''}`)}&body=${encodeURIComponent(brief)}`
  const formValid = unlocked && form.name.trim().length > 1 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) && form.scope.trim().length >= 20

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const copyBrief = async () => {
    try {
      await navigator.clipboard.writeText(brief)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      /* ignore */
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!formValid) return
    if (!endpoint) {
      window.location.href = mailto
      return
    }
    if (site.turnstileSiteKey && !turnstile.token) {
      setStatus({ kind: 'error', message: 'Please complete the human check.' })
      return
    }
    setStatus({ kind: 'sending' })
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, engagement, budget: amount, turnstileToken: turnstile.token || undefined }),
      })
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) throw new Error(data.error ?? `Request failed (${res.status})`)
      setStatus({ kind: 'sent' })
    } catch (err) {
      turnstile.reset()
      setStatus({ kind: 'error', message: err instanceof Error ? err.message : 'Something went wrong.' })
    }
  }

  return (
    <Section
      id="commission"
      eyebrow="Commission a project"
      title="Let’s build something that holds up in production"
      intro={<>Start with the budget. Once it clears the minimum, the full brief unlocks. <span className="font-mono text-sm text-ink-400">{minimumsSummary}</span></>}
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        {/* Step 1 */}
        <div className="panel h-fit p-6">
          <p className="font-mono text-xs text-ink-500">step 01</p>
          <h3 className="mt-1 text-lg font-semibold text-white">Budget qualification</h3>

          <fieldset className="mt-5">
            <legend className="label">Engagement type</legend>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {(Object.keys(budgetRules) as Engagement[]).map((key) => (
                <label
                  key={key}
                  className={`cursor-pointer rounded-lg border px-3 py-2 text-sm transition-colors ${
                    engagement === key ? 'border-emerald-400/60 bg-emerald-400/10 text-white' : 'hairline text-ink-300 hover:border-line-strong'
                  }`}
                >
                  <input type="radio" name={`${uid}-eng`} value={key} checked={engagement === key} onChange={() => setEngagement(key)} className="sr-only" />
                  <span className="block font-medium">{key === 'hourly_usd' ? 'Hourly' : 'Fixed-Price'}</span>
                  <span className="font-mono text-[11px] text-ink-400">{key === 'hourly_usd' ? '$/hr USD' : key === 'fixed_usd' ? '$ USD' : '₹ INR'}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-5">
            <label htmlFor={`${uid}-budget`} className="label">Your budget ({rule.unit})</label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-ink-400">{rule.symbol}</span>
              <input
                id={`${uid}-budget`}
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                placeholder={engagement === 'hourly_usd' ? '25' : engagement === 'fixed_usd' ? '2000' : '150000'}
                value={raw}
                onChange={(e) => setRaw(e.target.value)}
                className="input pl-7 font-mono"
                aria-describedby={`${uid}-gate`}
              />
            </div>
          </div>

          <div id={`${uid}-gate`} aria-live="polite" className="mt-4">
            {unlocked ? (
              <p className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm text-emerald-200">
                <Unlock size={16} className="mt-0.5 shrink-0" /> That works. Step 2 is unlocked.
              </p>
            ) : hasValue ? (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-amber-100">
                <p className="flex items-start gap-2">
                  <Info size={16} className="mt-0.5 shrink-0" />
                  <span>
                    Thanks for considering me. For {rule.label.toLowerCase()} work the budget needs to be <strong>{rule.phrase}</strong>, so I can give
                    every project proper engineering and testing time.
                  </span>
                </p>
                <p className="mt-2 pl-6 font-mono text-[11px] text-amber-200/70">{minimumsSummary}</p>
              </div>
            ) : (
              <p className="flex items-start gap-2 text-sm text-ink-400">
                <Lock size={14} className="mt-0.5 shrink-0" /> Enter a budget of {rule.phrase} to continue.
              </p>
            )}
          </div>
        </div>

        {/* Step 2 */}
        <div className="panel relative overflow-hidden p-6">
          <p className="font-mono text-xs text-ink-500">step 02</p>
          <h3 className="mt-1 text-lg font-semibold text-white">Commissioning brief</h3>

          <AnimatePresence mode="wait" initial={false}>
            {!unlocked ? (
              <motion.div key="locked" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex min-h-[360px] flex-col items-center justify-center text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border hairline bg-ink-850"><Lock size={20} className="text-ink-400" /></span>
                <p className="mt-4 font-medium text-ink-200">Locked until the budget qualifies</p>
                <p className="mt-1 max-w-xs text-sm text-ink-400">The brief, submit button and discovery-call booking appear once Step 1 clears the minimum.</p>
              </motion.div>
            ) : status.kind === 'sent' ? (
              <motion.div key="sent" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex min-h-[360px] flex-col items-center justify-center text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400/15"><Check size={22} className="text-emerald-300" /></span>
                <p className="mt-4 text-lg font-medium text-white">Brief received</p>
                <p className="mt-1 max-w-sm text-sm text-ink-400">Thanks, {form.name.split(' ')[0]}. I received your brief and will reply by email.</p>
                {site.calendarUrl && (
                  <a href={site.calendarUrl} target="_blank" rel="noreferrer" className="btn btn-ghost mt-5"><CalendarClock size={16} /> Book a discovery call now</a>
                )}
              </motion.div>
            ) : (
              <motion.form key="open" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} onSubmit={submit} className="mt-5 space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`${uid}-name`} className="label">Name *</label>
                    <input id={`${uid}-name`} className="input" required autoComplete="name" maxLength={120} value={form.name} onChange={set('name')} />
                  </div>
                  <div>
                    <label htmlFor={`${uid}-email`} className="label">Email *</label>
                    <input id={`${uid}-email`} className="input" type="email" required autoComplete="email" maxLength={200} value={form.email} onChange={set('email')} />
                  </div>
                  <div>
                    <label htmlFor={`${uid}-company`} className="label">Company / Organization</label>
                    <input id={`${uid}-company`} className="input" autoComplete="organization" maxLength={160} value={form.company} onChange={set('company')} />
                  </div>
                  <div>
                    <label htmlFor={`${uid}-type`} className="label">Project type</label>
                    <select id={`${uid}-type`} className="input" value={form.projectType} onChange={set('projectType')}>
                      {projectTypes.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor={`${uid}-timeline`} className="label">Timeline</label>
                    <select id={`${uid}-timeline`} className="input" value={form.timeline} onChange={set('timeline')}>
                      {timelines.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor={`${uid}-scope`} className="label">Scope brief * <span className="normal-case tracking-normal text-ink-500">(min 20 chars)</span></label>
                  <textarea id={`${uid}-scope`} className="input min-h-32" required maxLength={5000} placeholder="What are you building, what exists today, and what does success look like?" value={form.scope} onChange={set('scope')} />
                </div>
                {/* Honeypot: hidden from humans, bots tend to fill it. */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label htmlFor={`${uid}-website`}>Website</label>
                  <input id={`${uid}-website`} tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
                </div>

                {site.turnstileSiteKey && endpoint && <div ref={turnstile.ref} />}

                {status.kind === 'error' && (
                  <p className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-3 text-sm text-rose-200">
                    {status.message} You can also <a className="underline" href={mailto}>email the brief directly</a>.
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 border-t hairline pt-4">
                  {endpoint ? (
                    <button type="submit" className="btn btn-primary" disabled={!formValid || status.kind === 'sending'}>
                      {status.kind === 'sending' ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Submit brief
                    </button>
                  ) : (
                    <a href={formValid ? mailto : undefined} aria-disabled={!formValid} className={`btn btn-primary ${formValid ? '' : 'pointer-events-none opacity-45'}`}>
                      <Mail size={16} /> Open email client
                    </a>
                  )}
                  <button type="button" className="btn btn-ghost" onClick={copyBrief} disabled={!formValid}>
                    {copied ? <Check size={16} /> : <ClipboardCopy size={16} />} {copied ? 'Copied' : 'Copy brief'}
                  </button>
                  {site.calendarUrl ? (
                    <a href={site.calendarUrl} target="_blank" rel="noreferrer" className="btn btn-ghost"><CalendarClock size={16} /> Book discovery call</a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs text-ink-500" title="Set VITE_CALENDAR_URL to enable">
                      <CalendarClock size={14} /> Mention a discovery call in your brief if you’d like to book one.
                    </span>
                  )}
                </div>
                <p className="flex items-center gap-1.5 text-xs text-ink-500">
                  <ShieldCheck size={13} />
                  {endpoint ? 'Sent securely; budget is re-validated server-side.' : `This opens your email client and addresses the brief to ${site.email}.`}
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Section>
  )
}
