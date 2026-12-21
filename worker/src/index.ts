/**
 * Inquiry endpoint for deveshmehta.runs-on.dev
 *
 * - Re-validates budget thresholds server-side (hourly ≥ $15/hr; fixed-price strictly greater)
 * - Honeypot field + optional Cloudflare Turnstile verification
 * - CORS restricted to ALLOWED_ORIGINS
 * - Delivers the brief by email through the Resend API
 */

export interface Env {
  RESEND_API_KEY: string
  TURNSTILE_SECRET?: string
  ALLOWED_ORIGINS?: string
  TO_EMAIL?: string
  FROM_EMAIL?: string
}

type Engagement = 'hourly_usd' | 'fixed_usd' | 'fixed_inr'

/** Keep in sync with src/config/site.ts (budgetRules). */
const RULES: Record<Engagement, { min: number; inclusive: boolean; label: string; fmt: (n: number) => string }> = {
  hourly_usd: { min: 15, inclusive: true, label: 'Hourly (USD/hr)', fmt: (n) => `$${n.toLocaleString('en-US')}/hr` },
  fixed_usd: { min: 500, inclusive: false, label: 'Fixed-Price (USD)', fmt: (n) => `$${n.toLocaleString('en-US')}` },
  fixed_inr: { min: 50000, inclusive: false, label: 'Fixed-Price (INR)', fmt: (n) => `₹${n.toLocaleString('en-IN')}` },
}

const DEFAULT_ORIGINS = ['https://deveshmehta.runs-on.dev', 'http://localhost:5173', 'http://localhost:4173']
const MAX_BODY_BYTES = 20_000
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface Inquiry {
  name: string
  email: string
  company: string
  projectType: string
  timeline: string
  scope: string
  engagement: Engagement
  budget: number
}

function allowedOrigins(env: Env): string[] {
  const list = env.ALLOWED_ORIGINS?.split(',').map((s) => s.trim()).filter(Boolean)
  return list?.length ? list : DEFAULT_ORIGINS
}

function corsHeaders(origin: string | null, env: Env): Record<string, string> {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  }
  if (origin && allowedOrigins(env).includes(origin)) headers['Access-Control-Allow-Origin'] = origin
  return headers
}

function json(body: unknown, status: number, cors: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff', ...cors },
  })
}

function str(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : ''
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

/** Returns an Inquiry or an error message. */
function parse(body: Record<string, unknown>): Inquiry | string {
  const engagement = body.engagement as Engagement
  if (!(engagement in RULES)) return 'Invalid engagement type.'

  const budget = typeof body.budget === 'number' ? body.budget : Number(body.budget)
  if (!Number.isFinite(budget)) return 'Budget must be a number.'
  const rule = RULES[engagement]
  // hourly_usd: budget >= 15 · fixed_usd: budget > 500 · fixed_inr: budget > 50000
  const ok = rule.inclusive ? budget >= rule.min : budget > rule.min
  if (!ok) {
    const cmp = rule.inclusive ? 'at least' : 'greater than'
    return `Budget must be ${cmp} ${rule.fmt(rule.min)} for ${rule.label} engagements.`
  }

  const inquiry: Inquiry = {
    name: str(body.name, 120),
    email: str(body.email, 200),
    company: str(body.company, 160),
    projectType: str(body.projectType, 80),
    timeline: str(body.timeline, 80),
    scope: str(body.scope, 5000),
    engagement,
    budget,
  }
  if (inquiry.name.length < 2) return 'Please provide your name.'
  if (!EMAIL_RE.test(inquiry.email)) return 'Please provide a valid email address.'
  if (inquiry.scope.length < 20) return 'Please describe the project scope (at least 20 characters).'
  return inquiry
}

async function verifyTurnstile(token: string, secret: string, ip: string | null): Promise<boolean> {
  const form = new FormData()
  form.append('secret', secret)
  form.append('response', token)
  if (ip) form.append('remoteip', ip)
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form })
  const data = (await res.json()) as { success?: boolean }
  return data.success === true
}

async function sendEmail(env: Env, q: Inquiry): Promise<void> {
  const rule = RULES[q.engagement]
  const rows: [string, string][] = [
    ['Name', q.name],
    ['Email', q.email],
    ['Company', q.company || 'Not provided'],
    ['Engagement', rule.label],
    ['Budget', rule.fmt(q.budget)],
    ['Project type', q.projectType || 'Not provided'],
    ['Timeline', q.timeline || 'Not provided'],
  ]
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nScope:\n${q.scope}\n`
  const html = `<h2 style="font-family:sans-serif">New project inquiry</h2>
<table style="font-family:sans-serif;font-size:14px;border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666">${k}</td><td style="padding:4px 0"><strong>${escapeHtml(v)}</strong></td></tr>`)
    .join('')}</table>
<h3 style="font-family:sans-serif">Scope</h3>
<p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap">${escapeHtml(q.scope)}</p>`

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.FROM_EMAIL || 'Portfolio Inquiries <onboarding@resend.dev>',
      to: [env.TO_EMAIL || 'deveshmehta1001@gmail.com'],
      reply_to: q.email,
      subject: `Inquiry: ${q.projectType || 'Project'} · ${rule.fmt(q.budget)} · ${q.name}`.slice(0, 200),
      text,
      html,
    }),
  })
  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new Error(`Resend ${res.status}: ${detail.slice(0, 300)}`)
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin')
    const cors = corsHeaders(origin, env)

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    if (request.method === 'GET') return json({ ok: true, service: 'devesh-inquiry' }, 200, cors)
    if (request.method !== 'POST') return json({ ok: false, error: 'Method not allowed.' }, 405, cors)

    if (!origin || !allowedOrigins(env).includes(origin)) {
      return json({ ok: false, error: 'Origin not allowed.' }, 403, cors)
    }
    if (!(request.headers.get('Content-Type') ?? '').includes('application/json')) {
      return json({ ok: false, error: 'Expected application/json.' }, 415, cors)
    }

    const raw = await request.text()
    if (raw.length > MAX_BODY_BYTES) return json({ ok: false, error: 'Payload too large.' }, 413, cors)

    let body: Record<string, unknown>
    try {
      const parsed: unknown = JSON.parse(raw)
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error()
      body = parsed as Record<string, unknown>
    } catch {
      return json({ ok: false, error: 'Invalid JSON.' }, 400, cors)
    }

    // Honeypot: real users never see this field. Pretend success so bots learn nothing.
    if (str(body.website, 200)) return json({ ok: true }, 200, cors)

    if (env.TURNSTILE_SECRET) {
      const token = str(body.turnstileToken, 4096)
      const ok = token && (await verifyTurnstile(token, env.TURNSTILE_SECRET, request.headers.get('CF-Connecting-IP')))
      if (!ok) return json({ ok: false, error: 'Human verification failed. Please retry.' }, 403, cors)
    }

    const result = parse(body)
    if (typeof result === 'string') return json({ ok: false, error: result }, 422, cors)

    if (!env.RESEND_API_KEY) return json({ ok: false, error: 'Email service not configured.' }, 500, cors)

    try {
      await sendEmail(env, result)
    } catch (err) {
      console.error(err)
      return json({ ok: false, error: 'Could not deliver your message right now.' }, 502, cors)
    }
    return json({ ok: true }, 200, cors)
  },
} satisfies ExportedHandler<Env>
