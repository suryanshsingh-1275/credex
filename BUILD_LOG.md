# BUILD_LOG.md

Real events only. Days with no work say `Hours worked: 0` and one honest line. No backdating, no rewrites.

## Day 1 — 2026-12-20

**Hours worked:** 3

**Shipped today:** Initialized the repo on `main`, added the GitHub remote, and scaffolded a Next.js 16.5.3 App Router project with TypeScript strict mode, Tailwind CSS, ESLint, Prettier, Vitest, and `.env.example`. Added the model catalog data layer placeholder, disabled Cache Components/partial prefetching so dynamic routes and route handlers behave predictably, and verified `npm run typecheck`, `npm run lint`, `npm run build`, and `npm test` locally. Pushed commit 1.

**Learned:** Next.js 16 route handlers receive `params` as a Promise and `generateMetadata` receives an awaited params object. `partialPrefetching` requires `cacheComponents`, so the scaffold disables both to keep dynamic report pages simple. Next.js 16 ships with `next/og` `ImageResponse` for OG images. ESLint 10 emits peer-dependency warnings during install but the config still runs cleanly. Node is v20.20.0.

**Stuck on:** Nothing blocking. The only friction was the scaffold's `partialPrefetching` requiring `cacheComponents`; removed it and the build passed.

**Tomorrow:** Add the GitHub Actions CI workflow, then fetch official provider pricing pages and build the typed model catalog with `PRICING_SOURCES.md`.

**Assumptions:** Product name is Spendtrim (working default accepted). Hours are the 3 hours Suryansh reported for today. Supabase, Resend, and LLM credentials are not yet provided, so no live DB or email calls have been made. Deployment to Render has not happened. All commits use real timestamps; no dates were backdated.

**Progress:** Commit 1 scaffold; commit 2 BUILD_LOG and doc stubs; commit 3 CI workflow; commit 4 typed model catalog and PRICING_SOURCES.md from official pages fetched 2026-12-20; commit 5 MODEL_TIERS.md and src/data/tiers.ts; commit 6 workload/intake Zod schemas and schema tests; commit 7 cost engine current cost and downgrade; commit 8 routing, caching, batch, and committed-capacity levers with sequential attribution; commit 9 engine tests including the no-double-counting proof. The engine uses integer micro-dollars, applies levers sequentially, and clamps the committed lever so lever savings sum exactly to current minus optimized. Mistral batch, DeepSeek batch, and Groq batch/caching are unverified or not listed, so they are zero rather than invented.

## Day 2 — 2026-12-21

**Hours worked:** TODO(Suryansh)

**Shipped today:** TODO(real work)

**Learned:** TODO(real event)

**Stuck on:** TODO(real blocker or "None")

**Tomorrow:** TODO(real next step)

**Assumptions:** TODO(if any)

## Day 3 — 2026-12-22

**Hours worked:** TODO(Suryansh)

**Shipped today:** TODO(real work)

**Learned:** TODO(real event)

**Stuck on:** TODO(real blocker or "None")

**Tomorrow:** TODO(real next step)

**Assumptions:** TODO(if any)

## Day 4 — 2026-12-23

**Hours worked:** TODO(Suryansh)

**Shipped today:** TODO(real work)

**Learned:** TODO(real event)

**Stuck on:** TODO(real blocker or "None")

**Tomorrow:** TODO(real next step)

**Assumptions:** TODO(if any)

## Day 5 — 2026-12-24

**Hours worked:** TODO(Suryansh)

**Shipped today:** TODO(real work)

**Learned:** TODO(real event)

**Stuck on:** TODO(real blocker or "None")

**Tomorrow:** TODO(real next step)

**Assumptions:** TODO(if any)

## Day 6 — 2026-12-25

**Hours worked:** TODO(Suryansh)

**Shipped today:** TODO(real work)

**Learned:** TODO(real event)

**Stuck on:** TODO(real blocker or "None")

**Tomorrow:** TODO(real next step)

**Assumptions:** TODO(if any)