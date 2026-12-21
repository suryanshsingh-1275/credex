# RETRO.md

## Q1: What went well?

The deterministic cost engine is the strongest part of the build. The sequential lever waterfall (downgrade → routing → caching → batch → committed capacity) means lever savings sum exactly to total savings with no double counting, and the integer micro-dollar arithmetic keeps every number reproducible. The pricing catalog across six providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq) with cached-input, batch, and cache-write fields gives the engine enough detail to model real savings without inventing discounts. The intake fallback design worked: when the LLM is disabled or the daily cap is hit, the manual form is fully functional and the app still produces results. The public report serializer strips email and company before storage, so the share URL never leaks PII.

## Q2: What did not go well?

Documentation was left as stubs through most of the build, so README, ARCHITECTURE, GTM, UNIT_ECONOMICS, and METRICS were written late rather than iterated. The CRLF line-ending warnings on Windows created noisy git diffs on every commit. Pricing for Mistral batch, DeepSeek batch, and Groq batch/caching could not be confirmed from the fetched pages, so those entries are marked UNVERIFIED or "not listed" rather than guessed. No validation (lint, typecheck, tests, build) was run during the build per the working session constraints, so the tree has not been verified green.

## Q3: What will I do differently next time?

Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` after every feature commit instead of deferring validation. Set `.gitattributes` to normalize line endings to LF so Windows and Linux contributors do not produce CRLF diff noise. Write root documentation (README, ARCHITECTURE, GTM, UNIT_ECONOMICS, METRICS) alongside features instead of at the end. Verify pricing pages by hand for every provider before committing the model catalog, so UNVERIFIED entries are caught before the build.

## Q4: AI tool disclosure

Kilo Code / Antigravity was used as the pair-programming agent for this session: it wrote source files, tests, documentation, migration SQL, and commit messages, and it executed git commands. Suryansh directed the feature order, approved the commit sequence, and will supply the Render deployment steps, env var values, live URL, Lighthouse scores, and real customer-conversation content.

## Q5: Self-rating

TODO(Suryansh): self-rating belongs to the student. Leave blank until Suryansh fills it.