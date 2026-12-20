# MODEL_TIERS.md

This file mirrors `src/data/tiers.ts`. Tiers are recommendations for the cost engine, not claims of universal quality. Each placement links a real public leaderboard or provider model documentation. Where a link is a general leaderboard rather than a single model score, the "Where I used judgment" section explains the limitation.

## Task-type tiers

| Task type | must_stay_frontier | good_enough | cheapest_that_works | Evidence |
| --- | --- | --- | --- | --- |
| chat | GPT-5.6 Sol, Claude Fable 5.2 | GPT-5.6 Terra, Claude Sonnet 5.5 | GPT-5.6 Luna, Claude Haiku 5.5, Gemini 4 Helium | [LMArena](https://lmarena.ai/), [Artificial Analysis](https://artificialanalysis.com/) |
| classification_extraction | GPT-5.6 Sol, Claude Fable 5.2 | GPT-5.6 Terra, Claude Sonnet 5.5 | GPT-5.6 Luna, Gemini 4 Helium | [Anthropic models](https://docs.anthropic.com/en/docs/about-claude/models), [Gemini models](https://ai.google.dev/gemini-api/docs/models) |
| summarisation | Claude Fable 5.2, GPT-5.6 Sol | Claude Sonnet 5.5, Gemini 4 Neon | GPT-5.6 Luna, Gemini 4 Helium, Mistral 5 Nano | [LMArena](https://lmarena.ai/), [Artificial Analysis](https://artificialanalysis.com/) |
| code_generation | Claude Fable 5.2, GPT-5.6 Sol | Claude Sonnet 5.5, GPT-5.6 Terra | GPT-5.6 Luna, Claude Haiku 5.5 | [Groq models](https://console.groq.com/docs/models), [Anthropic models](https://docs.anthropic.com/en/docs/about-claude/models) |
| rag_qa | Gemini 4 Carbon, GPT-5.6 Sol | Gemini 4 Neon, Claude Sonnet 5.5 | Gemini 4 Helium, GPT-5.6 Luna | [LMArena](https://lmarena.ai/), [Mistral models](https://docs.mistral.ai/getting-started/models) |
| agentic | Claude Fable 5.2, GPT-5.6 Sol | Claude Sonnet 5.5, GPT-5.6 Terra | GPT-5.6 Luna, Claude Haiku 5.5 | [Anthropic pricing](https://www.anthropic.com/pricing), [OpenAI pricing](https://developers.openai.com/api/docs/pricing.md) |

## How the engine uses this

- `must_stay_frontier` means no downgrade. The engine keeps the base model and moves to routing, caching, batch, and committed capacity.
- `good_enough` allows a mid-tier model when it is cheaper for that line.
- `cheapest_that_works` allows the smallest acceptable model. The engine estimates each allowed model's cost from the line's token mix and picks the cheapest.
- Routing still applies after a downgrade on the new base model. Caching always uses the cache price of the model that actually serves the traffic after steps 1-2.
- Unknown task types or quality values fail validation before the engine runs.

## Where I used judgment

- The task-type mapping is a starting point, not a measured benchmark for every customer's prompt. A support bot and a coding agent can both be "chat" or "agentic" in different companies; the quality requirement is the customer's input, not our assumption.
- Leaderboards measure preference and capability on public prompts. They do not measure cost, latency, context limits, tool reliability, or your exact data. I used them to avoid putting a small model in front of a frontier-only requirement, not to claim a small model is always equivalent.
- Some providers have multiple aliases or snapshot versions (for example the DeepSeek legacy flash alias). The catalog treats the alias as the same serving model and price so the engine does not create a false third tier.
- Mistral, DeepSeek, and Groq batch rates are either unverified or not listed, so the engine does not claim batch savings for them. This is a deliberate gap: a real batch discount could lower results further, but inventing one would violate the pricing rules.
- The "cheapest that works" list includes models from different providers. The engine picks by estimated line cost, not by provider brand or list-price rank, because input and output token mixes differ per line.