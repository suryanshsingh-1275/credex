# LLM Pricing Sources

## Purpose

Spendtrim uses provider pricing data to estimate the cost of a workload across supported LLM providers. Pricing can change, and different models may have different rates for input tokens, output tokens, cached input, batch processing, and other billing categories.

The links below point to official provider documentation. Pricing values in the application's model catalogue should be checked against these sources before release.

## Official sources

| Provider | Official pricing source | Pricing information to verify |
|---|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing | Model-specific input, output, cached input, and batch rates |
| Anthropic | https://claude.com/platform/api | Model-specific input, output, and applicable cache rates |
| Google Gemini | https://ai.google.dev/gemini-api/docs/pricing | Model-specific input, output, cached content, and paid/free tier rates |
| Mistral | https://docs.mistral.ai/inference/pricing | Model-specific input and output rates |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing | Model-specific input, output, cache-hit, and cache-miss rates |
| Groq | https://console.groq.com/docs/models | Supported model IDs and their current pricing information |

## Pricing verification rules

For every model in the application's pricing catalogue, verify:

- Exact provider model ID.
- Input price per one million tokens.
- Output price per one million tokens.
- Cached input price, if supported and used.
- Batch price, if supported and used.
- Currency and billing unit.
- Whether the price applies to the API tier used by the application.

Do not assume that similarly named models have the same price. Do not treat a provider's free-tier price as the standard paid API price.

## Pricing calculation

For a basic workload, the estimated token cost is:

```text
input_cost =
  (input_tokens / 1,000,000) * input_price_per_million

output_cost =
  (output_tokens / 1,000,000) * output_price_per_million

total_cost = input_cost + output_cost
```

Where a provider supports cached input or batch processing, the calculation should apply those rates only to the eligible portion of the workload and only when the relevant assumptions are enabled.

## Verification record

**Documentation checked:** 21 December 2026

The official URLs above are the primary references for checking the model catalogue. The application should be treated as having verified pricing only after each configured model ID and rate has been compared against its provider's current documentation.

Pricing is subject to change. These estimates are planning figures and may differ from actual invoices due to provider billing rules, discounts, taxes, retries, and other usage factors.
