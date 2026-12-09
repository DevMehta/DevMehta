/** Central site configuration. Values prefixed VITE_ come from the build environment. */
const env = import.meta.env

export const site = {
  domain: 'deveshmehta.runs-on.dev',
  url: 'https://deveshmehta.runs-on.dev',
  name: 'Devesh Mehta',
  role: 'AI/ML Engineer & Full Stack Developer',
  location: 'Indore, India · Remote worldwide',
  email: 'deveshmehta1001@gmail.com',
  links: {
    github: 'https://github.com/DevMehta',
    linkedin: 'https://linkedin.com/in/devesh-mehta-se',
  },
  /** Cloudflare Worker endpoint for inquiries. Empty → mailto / copy-brief fallback. */
  inquiryEndpoint: (env.VITE_INQUIRY_ENDPOINT ?? '').trim(),
  /** Google Calendar appointment schedule URL for discovery calls. */
  calendarUrl: (env.VITE_CALENDAR_URL || 'https://calendar.app.google/WG1612f7vRrq9S3w9').trim(),
  /** Optional Cloudflare Turnstile site key. */
  turnstileSiteKey: (env.VITE_TURNSTILE_SITE_KEY ?? '').trim(),
} as const

export type Engagement = 'hourly_usd' | 'fixed_usd' | 'fixed_inr'

/**
 * Budget minimums. Hourly is inclusive (≥ $10/hr); fixed-price budgets must be strictly greater.
 * Mirrored in worker/src/index.ts.
 */
export interface BudgetRule {
  min: number
  inclusive: boolean
  label: string
  symbol: string
  unit: string
  display: string
  /** Human phrasing for notices, e.g. "at least $10/hr". */
  phrase: string
}

export const budgetRules: Record<Engagement, BudgetRule> = {
  hourly_usd: { min: 10, inclusive: true, label: 'Hourly', symbol: '$', unit: 'USD / hr', display: '≥ $10/hr', phrase: 'at least $10/hr (≥ $10/hr)' },
  fixed_usd: { min: 500, inclusive: false, label: 'Fixed-Price (USD)', symbol: '$', unit: 'USD total', display: '> $500 USD', phrase: 'more than $500 USD (> $500)' },
  fixed_inr: { min: 50000, inclusive: false, label: 'Fixed-Price (INR)', symbol: '₹', unit: 'INR total', display: '> ₹50,000 INR', phrase: 'more than ₹50,000 INR (> ₹50,000)' },
}

export const minimumsSummary = 'Minimums: ≥ $10/hr | > $500 USD | > ₹50,000 INR'

export function qualifies(engagement: Engagement, amount: number): boolean {
  const rule = budgetRules[engagement]
  if (!Number.isFinite(amount)) return false
  return rule.inclusive ? amount >= rule.min : amount > rule.min
}
