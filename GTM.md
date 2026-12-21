# GTM.md

## Target user

Software engineer or engineering manager at a Series A–B startup (10–60 people) who owns the LLM API bill. They have already shipped an AI feature (support bot, tagging pipeline, summarization, RAG QA) and are seeing a monthly LLM spend they have not revisited since launch. They search terms like "LLM API cost optimizer," "reduce OpenAI bill," "Anthropic batch pricing," and "prompt caching savings."

## Trigger moment

The monthly provider invoice arrives and is higher than expected, or the CFO asks engineering to justify AI spend. The engineer wants a defensible breakdown—current vs. optimized, with per-lever savings—before committing to a committed-capacity contract or a model migration.

## Communities and channels (no paid budget)

- **X / Twitter**: post the public report link with the savings figure and the OG image; tag LLM infra accounts and founder threads about API cost.
- **Hacker News**: launch post showing a real before/after for a common stack (e.g., "We cut a $2,400/month GPT-4 support bot to $900/month with downgrade + caching + batch").
- **Discords and Slacks**: LLM engineering, AI startup, and indie hacker servers where people discuss API bills.
- **Newsletters**: reply to LLM ops and AI tooling newsletters with a one-line link to the free calculator.
- **Reddit**: r/MachineLearning, r/LocalLLaMA, r/sidebar (self-post only where allowed).

## 30-day plan for the first 100 users (no paid budget)

- **Week 1**: Ship the landing page and calculator. Post on HN and X. Share with 5 founder friends for feedback. Target: 10 reports, 2 calls booked.
- **Week 2**: Add the "tell me when prices drop" lead capture. Post in 3 Discords and 2 Slacks. Target: 30 cumulative reports, 5 calls.
- **Week 3**: Publish a before/after case study on X and a newsletter reply. Target: 60 cumulative reports, 10 calls.
- **Week 4**: Repost the HN launch with updated numbers. Add share-to-X on report pages. Target: 100 cumulative reports, 15 calls.

## Meterline-only channel

Meterline's routing-gateway data and public model benchmarks can power a "live price check" page that shows which providers actually lowered list prices this month—something a generic cost calculator cannot do because it only knows list prices, not real-time gateway routing data.

## Good week-1 numbers

- 20+ reports created
- 5+ email signups
- 1+ Meterline call booked from a high-savings CTA
- Lighthouse mobile Accessibility >= 90 on the deployed URL