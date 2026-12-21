# TESTS.md

Run the full suite from the repo root:

```
npm test
```

That is `vitest run`. Watch mode: `npm run test:watch`.

## Cost engine (`tests/engine.test.ts`)

1. `matches hand-computed current cost` — GPT-5.6 Luna, 1000 requests, 1000 in / 500 out tokens, expected 800_000 micro-dollars.
2. `never optimizes above current cost and never goes negative` — several lines including frontier + cache/batch and a Groq model with no cache.
3. `keeps a frontier model when the quality requires it` — `must_stay_frontier` produces no downgrade lever.
4. `downgrades a non-frontier line to the cheapest acceptable model` — `chooseDowngrade` changes GPT-5.6 Sol on `good_enough`.
5. `applies the documented routing split` — code_generation / good_enough uses 30% to the provider smallest after downgrade.
6. `uses the new model cache pricing after a downgrade, not the old model price` — caching savings match the post-downgrade portions.
7. `returns zero caching savings when the serving model has no cache price` — Groq OSS 120B.
8. `applies the batch discount to the batch-eligible share` — Haiku 5.5, 100% batch-eligible, 50% batch rate.
9. `scales batch savings by the batch-eligible share` — 50% eligible is half of 100% eligible on the same line.
10. `applies the 20% committed discount last` — last lever is `committed`; remaining cost is current minus the sum of levers.
11. `sums lever savings exactly to total savings without double-counting` — waterfall identity.
12. `returns an honest no-savings message for a zero-cost line`.
13. `scales annual savings by twelve and totals lines correctly` — support bot + nightly tagging presets.
14. `returns three distinct top model options per line`.

## LLM output validation (`tests/schemas.test.ts`)

15. `accepts a bundled preset` — workload schema.
16. `rejects an unknown model id`.
17. `rejects zero requests`.
18. `accepts valid JSON with inferred flags`.
19. `rejects malformed JSON`.
20. `rejects missing fields`.
21. `rejects out-of-range values`.
22. `rejects an unknown model name`.
23. `requires inferred flags`.
24. `handles prose and code fences around JSON`.
25. `maps known display names and rejects unknown ones`.

## Rate limiter (`tests/rate-limit.test.ts`)

26. `allows requests under the max`.
27. `blocks the third request in the window`.
28. `isolates counters per hashed IP`.

## Daily LLM budget (`tests/ai-budget.test.ts`)

29. `allows calls while the daily cap remains`.
30. `blocks after the daily cap is exhausted`.
31. `never allows a configured cap above $5/day`.

## Public serializer (`tests/public-report.test.ts`)

32. `strips email and company keys from a tainted payload`.

CI runs `npm test` on every push to `main` via `.github/workflows/ci.yml`.
