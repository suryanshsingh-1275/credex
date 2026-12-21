# ARCHITECTURE.md

## System diagram (Mermaid)

```mermaid
flowchart TD
    A[Visitor lands on /] --> B[Describe workload]
    B --> C[Manual form or AI intake textarea]
    C --> D{AI intake?}
    D -- Yes --> E[POST /api/intake]
    E --> F[Rate limit -> daily budget -> LLM -> Zod -> fallback]
    F -- Valid JSON --> G[Show extracted lines with inferred badges]
    F -- Fallback --> H[Manual form only]
    G --> I[Press Calculate]
    H --> I
    I --> J[calculateWorkload sequential waterfall]
    J --> K[Downgrade -> Routing -> Caching -> Batch -> Committed]
    K --> L[Results page: headline + per-line + chart + CTAs]
    L --> M[Save report -> POST /api/reports]
    M --> N[Store report snapshot, strip PII, nanoid id]
    N --> O[Public URL /r/[id] + OG image]
    L --> P[Lead capture after results -> POST /api/leads]
    P --> Q[Resend email + Supabase leads table]
    style J fill:#e1f5e1,stroke:#333
    style N fill:#fff3e0,stroke:#333
    style O fill:#e3f2fd,stroke:#333
```

## Data flow: plain-English input to final report

1. **Input** — visitor types a workload description in the textarea on `/` (example pre-filled: support bot on GPT-4-class models, 40k chats/month, long system prompt, nightly tagging job).
2. **AI intake (optional)** — `POST /api/intake` validates length (max 1500 chars), applies per-IP rate limiting (5/hour), checks the daily LLM budget reserve, calls the LLM provider with a 12s timeout and JSON mode, then Zod-validates the extraction against the intake schema. One repair attempt is allowed. Anything else returns `fallback: true` and the manual form keeps working.
3. **Workload form** — extracted lines (or manually entered lines) render in the multi-line form with per-line model, task type, quality requirement, volume, tokens, prefix share, and batch share. Inferred fields get an "Inferred" badge. localStorage persists across reloads with a versioned key and Zod safe-parse fallback.
4. **Cost engine** — `calculateWorkload` runs per line:
   - **Current cost** = requests × (inputTokens × inputPrice + outputTokens × outputPrice) / 1e6, in integer micro-dollars.
   - **Downgrade** — cheapest allowed model meeting the quality requirement for that task type; `must_stay_frontier` skips this lever.
   - **Routing** — documented share of easy traffic to the provider's smallest model (varies by task type and quality; 0% for `must_stay_frontier`).
   - **Caching** — repeated-prefix input share priced at the serving model's cache-read rate after steps 1-2; zero for providers without caching.
   - **Batch** — batch-eligible share at the provider's batch rate; no stacking with cache unless docs confirm it.
   - **Committed capacity** — flat 20% off remaining spend, applied last ("Meterline discount," labeled as an assumption).
5. **Results** — headline current/optimized/annual numbers, per-line breakdown, top-3 model options, lever contribution chart, honest CTAs (under $50/month, over $1,000/month call CTA).
6. **Report** — `POST /api/reports` saves the workload + engine snapshot + engine version with a nanoid(12) id. The public serializer strips email, company, role, spend band, and name. Public URL: `/r/[id]`.
7. **Public page + OG** — `generateMetadata` sets title, description, canonical URL, Open Graph, and Twitter cards. `opengraph-image.tsx` renders a `next/og` ImageResponse with the annual savings figure.
8. **Lead capture** — after results, email + optional company/role/spend band writes to the `leads` table (separate from reports) and sends a Resend confirmation. Honeypot field and per-IP rate limiting (5/hour) protect against abuse.

## Why this stack

- **Next.js App Router + TypeScript strict** — App Router route handlers and server components fit the report + API surface; strict TypeScript catches schema mismatches between the engine and the UI.
- **Tailwind CSS** — utility-first styling keeps the results page screenshot-ready without a heavy component library.
- **Zod** — single source of truth for workload, intake, and lead validation on both client and server.
- **Vitest** — fast, dependency-light test runner for the deterministic engine and validation logic.
- **Supabase Postgres (service role, server-side only)** — relational storage for reports, leads, rate-limit counters, and LLM usage reservations. The service-role key never reaches the browser.
- **Resend** — transactional email for lead confirmations and report delivery.
- **Render Web Service (Node)** — `npm ci && npm run build` / `npm start`, health check at `/api/health`, free tier eligible.

## LLM cost and latency bounds

- Intake is the only LLM call. It is gated by `LLM_ENABLED`, per-IP rate limits, and a hard daily cap (`DAILY_LLM_CAP_USD`, default $2.00, hard ceiling $5.00). Before each call the engine reserves the worst-case cost (max input + max_tokens at the configured model price).
- Timeout is 12s; `max_tokens` is capped at 1200. A failed, timed-out, or capped call shows "AI intake is unavailable, fill in the form manually" — the manual form is fully deterministic and never calls an LLM.
- Cost math is integer micro-dollar arithmetic with no external calls, so the results page and `/r/[id]` render in milliseconds.

## 10,000 reports per day

- The cost engine is pure in-memory arithmetic; rendering a report is cheap.
- Report writes go to Supabase Postgres via the service role. At 10k/day that is ~0.12 writes/second, well within Supabase free-tier write limits.
- Rate-limit counters default to in-memory; the async Supabase path (`rate_limits` table, `llm_usage` table) can be enabled by configuring `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
- OG images use `next/og` on the Node runtime; each image is generated once per request and can be cached at the edge or CDN in front of Render.
- Email via Resend is fire-and-forget; a failed send still stores the lead and shows a graceful message.