# Spendtrim

Spendtrim is a free, no-login web app that turns a plain-English description of an LLM workload into a cost breakdown, realistic savings, and a shareable report. Built for engineers and founders who own an LLM API bill and want to see whether model choice, caching, batch, or committed capacity can cut spend.

## Live deployment

Deployed on Render: TODO(Suryansh): paste the live Render URL here after deployment.

## Quick start

```bash
# 1. Install
npm ci

# 2. Copy env vars and fill in the ones you have
cp .env.example .env.local
# Edit .env.local: NEXT_PUBLIC_SITE_URL, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
# RESEND_API_KEY, EMAIL_FROM, LLM_PROVIDER, LLM_API_KEY, LLM_MODEL, LLM_ENABLED,
# DAILY_LLM_CAP_USD, IP_HASH_SALT

# 3. Run the database migration in Supabase SQL editor
# See supabase/migrations/0001_init.sql

# 4. Dev server
npm run dev

# 5. Lint, typecheck, tests
npm run lint
npm run typecheck
npm test
```

## Env vars

| Var | Required | Default | Purpose |
|-----|----------|---------|---------|
| NEXT_PUBLIC_SITE_URL | yes | http://localhost:3000 | Canonical URL for OG images and share links |
| SUPABASE_URL | no | — | Postgres connection (server-side only) |
| SUPABASE_SERVICE_ROLE_KEY | no | — | Supabase admin key (server-side only) |
| RESEND_API_KEY | no | — | Transactional email for lead confirmations |
| EMAIL_FROM | no | Spendtrim <reports@spendtrim.app> | From address for Resend |
| LLM_PROVIDER | no | gemini | LLM provider for plain-English intake (`gemini`, `openai`, `anthropic`) |
| LLM_API_KEY | no | — | LLM API key |
| LLM_MODEL | no | gemini-2.0-flash | LLM model for intake extraction (free tier, $0) |
| LLM_ENABLED | no | true | Set false to disable AI intake entirely |
| DAILY_LLM_CAP_USD | no | 2.00 | Hard daily cap on LLM spend (max $5/day) |
| IP_HASH_SALT | no | change-me-in-production | Salt for hashing client IPs before rate limits |

## Decisions

1. **Next.js App Router, Node runtime** — needed for `next/og` dynamic OG images and server-side route handlers with Supabase/Resend. Edge runtime cannot run `createClient` with the service role reliably.
2. **Integer micro-dollars** — all cost math uses integer micro-dollars so lever savings sum exactly to total savings with no floating-point drift.
3. **Sequential lever waterfall** — downgrade → routing → caching → batch → committed capacity, applied in order so each lever sees the result of the previous one and savings never double-count.
4. **In-memory rate limits with Supabase fallback** — rate limit counters live in memory for speed, with a Supabase-backed async path when credentials are configured. Falls back gracefully when Supabase is absent.
5. **AI intake is optional** — `LLM_ENABLED=false` or a hit daily cap falls back to the fully working manual form. The app never depends on an LLM call to show results.

## Repo contents

- `src/app/page.tsx` — landing + workload calculator
- `src/app/r/[id]/page.tsx` — public shareable report (no PII)
- `src/app/r/[id]/opengraph-image.tsx` — dynamic OG image via `next/og`
- `src/app/api/intake/route.ts` — plain-English workload extraction
- `src/app/api/reports/route.ts` — create and share a report
- `src/app/api/leads/route.ts` — lead capture with honeypot and rate limits
- `src/app/api/health/route.ts` — health check for Render
- `src/lib/engine/{types,levers,calculate,recommend}.ts` — deterministic cost engine
- `src/data/models.ts` — typed 18-model pricing catalog across 6 providers
- `src/data/tiers.ts` — model tier placements per task type
- `src/lib/schemas/{workload,intake}.ts` — Zod validation schemas
- `src/lib/llm/{provider,intake,budget}.ts` — swappable LLM provider and daily budget guard
- `src/lib/security/{rateLimit,ip,honeypot}.ts` — per-IP hashed rate limiting
- `src/lib/db/{client,public-report}.ts` — Supabase client and PII-stripped serializer
- `src/lib/email/report.ts` — Resend transactional email
- `src/components/*` — React components (form, results, chart, CTAs, share)
- `tests/**/*.test.ts` — Vitest suite (engine, schemas, rate limit, budget, public serializer)
- `supabase/migrations/0001_init.sql` — reports, leads, llm_usage, rate_limits tables
- `render.yaml` — Render blueprint (build: `npm ci && npm run build`, start: `npm start`)

## Docs

- `ARCHITECTURE.md` — Mermaid system diagram, data flow, stack justification, scale path
- `BUILD_LOG.md` — day-by-day honest build log
- `PRICING_SOURCES.md` — every price with official URL and checked date
- `MODEL_TIERS.md` — tier placements with evidence links
- `PROMPTS.md` — full intake system prompt, user prompt, repair rules
- `TESTS.md` — test inventory with file and coverage
- `GTM.md` — go-to-market plan
- `UNIT_ECONOMICS.md` — margin, CAC, conversion math
- `METRICS.md` — North Star and input metrics
- `LANDING_COPY.md` — hero, subheadline, CTA, social proof, FAQ
- `CUSTOMER_CONVERSATIONS.md` — interview script and conversation templates
- `RETRO.md` — five-question retrospective from real events

## CI

`.github/workflows/ci.yml` runs `npm ci`, `npm run lint`, `npm run typecheck`, and `npm test` on every push to `main` and every PR.

## Render deployment checklist

1. Create a new Web Service on Render and connect this GitHub repo.
2. Runtime: Node, Build command: `npm ci && npm run build`, Start command: `npm start`.
3. Add health check path: `/api/health`.
4. Paste the env vars from `.env.example` (all `sync: false` values except `NODE_VERSION`, `DAILY_LLM_CAP_USD`, `LLM_CALL_RESERVE_USD`, `IP_HASH_SALT`).
5. Run `supabase/migrations/0001_init.sql` in the Supabase SQL editor.
6. Deploy. The free tier cold-starts; keep an uptime ping on `/api/health` if reviewers need fast first loads.