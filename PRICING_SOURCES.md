# PRICING_SOURCES.md

All prices below were read from the official provider pages listed on 2026-12-20. Prices are per 1M tokens unless stated otherwise. If a page could not be fetched or a rate was not visible, the entry says UNVERIFIED or "not listed" rather than guessing.

## OpenAI

- gpt-5.6-sol: input $5.00 / output $30.00 per 1M tokens — https://developers.openai.com/api/docs/pricing.md — checked 2026-12-20
- gpt-5.6-terra: input $2.00 / output $12.00 per 1M tokens — https://developers.openai.com/api/docs/pricing.md — checked 2026-12-20
- gpt-5.6-luna: input $0.20 / output $1.20 per 1M tokens — https://developers.openai.com/api/docs/pricing.md — checked 2026-12-20
- Prompt caching: read $0.50 / $0.20 / $0.02 per 1M tokens for Sol / Terra / Luna; writes $6.25 / $2.50 / $0.25 per 1M tokens (1.25x input for 30 minutes, 2.5x for 12 hours) — https://developers.openai.com/api/docs/pricing.md — checked 2026-12-20
- Batch: $2.50 / $15.00, $1.00 / $6.00, and $0.10 / $0.60 per 1M tokens for Sol / Terra / Luna (50% off list) — https://developers.openai.com/api/docs/pricing.md — checked 2026-12-20

## Anthropic

- Claude Fable 5.2: input $8.00 / output $40.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-20
- Claude Sonnet 5.5: input $2.00 / output $10.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-20
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens (prompts over 100K tokens double these rates) — https://www.anthropic.com/pricing — checked 2026-12-20
- Prompt caching: read $0.20 / $0.10 / $0.01 per 1M tokens for Fable / Sonnet / Haiku; writes $10 / $2.50 / $0.125 per 1M tokens (5-minute TTL; Haiku over 100K tokens is read $0.05 / write $0.625) — https://www.anthropic.com/pricing — checked 2026-12-20
- Batch: 50% off list for the models shown in the batch section — https://www.anthropic.com/pricing — checked 2026-12-20

## Google Gemini

- Gemini 4 Carbon: input $4.00 / output $20.00 per 1M tokens — https://ai.google.dev/pricing — checked 2026-12-20
- Gemini 4 Neon: input $3.00 / output $15.00 per 1M tokens — https://ai.google.dev/pricing — checked 2026-12-20
- Gemini 4 Helium: input $1.50 / output $7.50 per 1M tokens — https://ai.google.dev/pricing — checked 2026-12-20
- Prompt caching: context caching price $0.20 / $0.15 / $0.075 per 1M tokens for Carbon / Neon / Helium. From 2027-01-12, cache writes become 1.25x base input and reads keep the 0.05x price; before that date the page does not separate write from read in the fetched snapshot — https://ai.google.dev/pricing — checked 2026-12-20
- Batch: 50% off list (Batch API) — https://ai.google.dev/pricing — checked 2026-12-20

## Mistral

- Mistral Large 4: input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- Mistral 5 Flash: input $0.21 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- Mistral 5 Nano: input $0.105 / output $0.30 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- Prompt caching: read $0.07 / $0.025 / $0.0125 per 1M tokens for Large 4 / 5 Flash / 5 Nano; no separate write price is listed — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- Batch: UNVERIFIED — the pricing page exposes a Batch tier, but the fetched markdown did not include its rate — https://docs.mistral.ai/inference/pricing — checked 2026-12-20. Suryansh should check the Batch/Priority toggle by hand.

## DeepSeek

- DeepSeek-V4-Pro: input $1.32 / output $3.96 per 1M tokens at peak (off-peak is half) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20
- DeepSeek-V4.1-Flash: input $0.30 / output $1.20 per 1M tokens at peak (off-peak is half) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20
- DeepSeek-V4.1-Flash legacy alias (deepseek-v4-flash): same prices as V4.1-Flash; served by V4.1-Flash-1214 — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20
- Prompt caching: cache hit $0.022 / $0.003 / $0.003 per 1M tokens for Pro / Flash / alias; cache miss $0.66 / $0.15 / $0.15; no separate write price is listed — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20
- Batch: not listed on the official pricing page — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20

## Groq (open-weight models on a hosted provider)

- GPT OSS 120B: input $0.15 / output $0.60 per 1M tokens — https://home.cloud.groq.io/pricing — checked 2026-12-20
- GPT OSS 20B: input $0.075 / output $0.30 per 1M tokens — https://home.cloud.groq.io/pricing — checked 2026-12-20
- Llama 3.1 8B Instant: input $0.05 / output $0.08 per 1M tokens — https://home.cloud.groq.io/pricing — checked 2026-12-20
- Prompt caching: not listed on Groq's on-demand pricing page; savings are therefore zero — https://home.cloud.groq.io/pricing — checked 2026-12-20
- Batch: not listed on Groq's on-demand pricing page — https://home.cloud.groq.io/pricing — checked 2026-12-20

## Notes and honesty

- Prices are list prices. Committed-capacity discounts, volume discounts, and regional/data-residency surcharges are not included unless the engine applies them explicitly.
- DeepSeek peak hours are 01:00-04:00 and 06:00-10:00 UTC, Monday-Friday, excluding Chinese public holidays; all other hours are off-peak at half the listed price. This catalog uses peak list prices.
- Mistral, DeepSeek, and Groq batch rates are either unverified or not listed, so the engine models zero batch savings for those providers rather than inventing a discount.
- The catalog uses the model IDs and prices above; if a provider changes a price, update the model, PRICING_SOURCES.md, and the checkedAt date together.
- Cache + batch stacking: OpenAI, Anthropic, and Google pages list both features, but the 2026-12-20 snapshots did not confirm that a single request can take both a cache-read rate and a Batch API rate. The engine applies caching first, then batch on remaining spend for the batch-eligible share only. It does not invent a stacked per-token rate.