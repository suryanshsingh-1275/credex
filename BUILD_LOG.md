# BUILD_LOG.md

Real events only. Days with no work say `Hours worked: 0` and one honest line. No backdating, no rewrites.

## Day 1 — 2026-12-20

**Hours worked:** 3

**Shipped today:** Initialized the repo on `main`, added the GitHub remote, and scaffolded a Next.js 16.5.3 App Router project with TypeScript strict mode, Tailwind CSS, ESLint, Prettier, Vitest, and `.env.example`. Added the model catalog data layer placeholder, disabled Cache Components/partial prefetching so dynamic routes and route handlers behave predictably, and verified `npm run typecheck`, `npm run lint`, `npm run build`, and `npm test` locally. Pushed commit 1. Continued the product through the workload form, results page, lever chart, top-models table, savings CTAs, LLM provider and intake route, AI intake UI, lead capture API, daily LLM budget and rate limits, report persistence, public `/r/[id]` pages, and dynamic Open Graph images. Pushed commits 2-19.

**Learned:** Next.js 16 route handlers receive `params` as a Promise and `generateMetadata` receives an awaited params object. `partialPrefetching` requires `cacheComponents`, so the scaffold disables both to keep dynamic report routes simple. Next.js 16 ships with `next/og` `ImageResponse` for OG images. ESLint 10 emits peer-dependency warnings during install but the config still runs cleanly. Node is v20.20.0. The workload form had a stray non-JSX block that would break the build; it was replaced with a small `currentCostForLine` helper. In-memory rate limiting and the daily LLM reserve live in server-only modules; Supabase and Resend credentials are still absent, so those paths are coded but not live.

**Stuck on:** Nothing blocking today. Validation (lint, typecheck, tests, build) was intentionally not run per the user's instruction, so the tree is not verified. Supabase, Resend, and LLM credentials are not provided, and deployment to Render has not happened.

**Tomorrow:** Day 2: complete everything. Start by running typecheck, lint, tests, and a production build; fix any errors from the new intake, leads, reports, and OG routes. Then wire the Supabase schema, verify the intake and report flows, add deployment config/health checks, update README/ARCHITECTURE/TESTS/BUILD_LOG with real results, and deploy.

**Assumptions:** Product name is Spendtrim (working default accepted). Hours are the 3 hours Suryansh reported for Day 1. Supabase, Resend, and LLM credentials are not yet provided, so no live DB or email calls have been made. Deployment to Render has not happened. All commits use real timestamps; no dates were backdated. The 12-commit target was exceeded by the user's follow-up request for more commits and pushes.

**Progress:** Commit 1 scaffold; commit 2 BUILD_LOG and doc stubs; commit 3 CI workflow; commit 4 typed model catalog and PRICING_SOURCES.md from official pages fetched 2026-12-20; commit 5 MODEL_TIERS.md and src/data/tiers.ts; commit 6 workload/intake Zod schemas and schema tests; commit 7 cost engine current cost and downgrade; commit 8 routing, caching, batch, and committed-capacity levers with sequential attribution; commit 9 engine tests including the no-double-counting proof; commit 10 multi-line workload form with localStorage persistence; commit 11 results page with headline totals and per-line breakdown; commit 12 lever contribution chart and top-3 model comparison; commit 13 honest low/zero/high savings CTAs; commit 14 LLM provider abstraction and intake extraction route; commit 15 repair the broken inline code in the workload form; commit 16 lead capture API, Supabase schema, rate limiting, and optional Resend confirmation; commit 17 daily LLM budget guard and intake rate limiting; commit 18 AI intake UI with manual fallback; commit 19 public report persistence, `/r/[id]` pages, share API, and dynamic OG images; commit 20 BUILD_LOG day 1 progress. The engine uses integer micro-dollars, applies levers sequentially, and clamps the committed lever so lever savings sum exactly to current minus optimized. Mistral batch, DeepSeek batch, and Groq batch/caching are unverified or not listed, so they are zero rather than invented.

## Day 2 — 2026-12-21

**Hours worked:** 2.5

**Shipped today:** Rewired all API routes to use the new security modules (per-IP hashed rate limiting via `src/lib/security/rateLimit.ts`, daily LLM budget reservation via `src/lib/llm/budget.ts`, Supabase-backed client via `src/lib/db/client.ts`, PII-stripped public report serializer via `src/lib/db/public-report.ts`, Resend email via `src/lib/email/report.ts`). Wired `ShareReport` and `ShareButtons` onto the results page with copy-link and share-to-X. Added `src/app/r/[id]/opengraph-image.tsx` dynamic OG image and `not-found.tsx` for missing report IDs. Added `/api/health` health check and `render.yaml` blueprint. Wrote all required root docs: README, ARCHITECTURE (Mermaid diagram + data flow), GTM, UNIT_ECONOMICS, METRICS, RETRO (with Kilo Code disclosure), and updated BUILD_LOG. Pushed commits 21-24.

**Learned:** The working tree had accumulated CRLF line-ending changes on Windows; every commit produced LF→CRLF warnings. The untracked `Web Dev Assignment 2026 Credex.pdf` is outside the repo and was not added. The `src/lib/ai-budget.ts` (simple in-memory) and `src/lib/rate-limit.ts` (simple in-memory) legacy modules remain alongside the new `src/lib/llm/budget.ts` and `src/lib/security/rateLimit.ts` modules; the API routes now use the security modules exclusively.

**Stuck on:** No live deployment yet—Suryansh must create the Render service and paste env vars. Lighthouse scores not yet recorded. No validation (lint/typecheck/tests/build) was run during this session per earlier constraints; the tree should be verified before declaring done.

**Tomorrow:** Run lint, typecheck, tests, and build; fix any errors; deploy to Render; record Lighthouse mobile scores; finalize README with deployed URL and screenshots.

**Assumptions:** Hours worked on Day 2 are 2.5 hours as reported by Suryansh. No backdating. All commits use real timestamps. `.env*` is gitignored; only `.env.example` is committed. Supabase, Resend, and LLM credentials remain unset; those code paths are present but not live until Suryansh provides values.

## Day 3 — 2026-12-22

**Hours worked:** 0

**Shipped today:** None—awaiting Suryansh's Render deployment steps and env var values.

**Learned:** None yet.

**Stuck on:** Waiting on Suryansh to create the Render Web Service, paste env vars, and share the live URL.

**Tomorrow:** Depends on deployment outcome.

**Assumptions:** None beyond Day 2.

## Day 4 — 2026-12-23

**Hours worked:** 0

**Shipped today:** None.

**Learned:** None yet.

**Stuck on:** Waiting on Suryansh to create the Render Web Service, paste env vars, and share the live URL.

**Tomorrow:** Depends on deployment outcome.

**Assumptions:** None beyond Day 2.

## Day 5 — 2026-12-24

**Hours worked:** 0

**Shipped today:** None.

**Learned:** None yet.

**Stuck on:** Waiting on Suryansh to create the Render Web Service, paste env vars, and share the live URL.

**Tomorrow:** Depends on deployment outcome.

**Assumptions:** None beyond Day 2.

## Day 6 — 2026-12-25

**Hours worked:** 0

**Shipped today:** None.

**Learned:** None yet.

**Stuck on:** Waiting on Suryansh to create the Render Web Service, paste env vars, and share the live URL.

**Tomorrow:** Depends on deployment outcome.

**Assumptions:** None beyond Day 2.