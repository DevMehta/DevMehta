# Inquiry Worker

Cloudflare Worker behind the portfolio's **Commission a Project** form. It:

- re-checks the budget on the server: hourly **≥ $15/hr USD** (inclusive: `budget >= 15`), fixed-price **> $500 USD** (`budget > 500`) and **> ₹50,000 INR** (`budget > 50000`). Anything else gets a `422`
- drops bot submissions caught by a hidden honeypot field (`website`)
- verifies Cloudflare Turnstile if `TURNSTILE_SECRET` is set
- accepts CORS requests only from `ALLOWED_ORIGINS` (by default the live site plus the Vite dev/preview ports on localhost)
- emails the brief to `deveshmehta1001@gmail.com` through [Resend](https://resend.com), with `reply_to` set to the client

## Deploy

```bash
cd worker
npm install
npx wrangler login

# Required: Resend API key (Resend dashboard → API Keys)
npx wrangler secret put RESEND_API_KEY

# Optional: Turnstile secret (Cloudflare dashboard → Turnstile → your site)
npx wrangler secret put TURNSTILE_SECRET

npx wrangler deploy
```

`wrangler deploy` prints a URL like `https://devesh-inquiry.<your-subdomain>.workers.dev`.

## Connect the site

In the GitHub repo, go to **Settings → Secrets and variables → Actions → Variables** and add:

| Variable | Value |
|---|---|
| `VITE_INQUIRY_ENDPOINT` | the Worker URL printed by `wrangler deploy` |
| `VITE_CALENDAR_URL` | *(optional)* overrides the default booking link `https://calendar.app.google/WG1612f7vRrq9S3w9` |
| `VITE_TURNSTILE_SITE_KEY` | *(optional)* Turnstile **site** key. Set it only if `TURNSTILE_SECRET` is set too |

Then push to `main` or re-run the workflow. When `VITE_INQUIRY_ENDPOINT` is empty, the site falls back to **Open email client** and **Copy brief**.

For local development, put the same variables in `../.env.local`.

## Email sender

`FROM_EMAIL` in `wrangler.toml` defaults to `onboarding@resend.dev`. That address only delivers to the email that owns the Resend account. For production, verify a domain in Resend (for example, a domain you control) and change `FROM_EMAIL` to an address on that domain.

## Local test

```bash
npx wrangler dev   # set the key for local dev in worker/.dev.vars: RESEND_API_KEY=...
curl -X POST http://localhost:8787 \
  -H 'Origin: http://localhost:5173' -H 'Content-Type: application/json' \
  -d '{"engagement":"hourly_usd","budget":14.99,"name":"Test","email":"a@b.co","scope":"twenty characters at least"}'
# → 422 "Budget must be at least $15/hr…"   (budget 15 passes; fixed_usd 500 and fixed_inr 50000 are rejected)
```
