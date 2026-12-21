# Testing Strategy

## Overview

Spendtrim separates natural-language workload extraction from deterministic cost calculation. This makes it possible to test the calculation engine independently from the LLM integration.

The cost engine should produce predictable results for the same workload and pricing inputs. The LLM integration should validate model output before the extracted values are passed into the application.

The tests below describe the coverage expected for the project. Test results should only be marked as passing after they have been executed locally or in CI.

## Cost engine tests

| Test | Expected behaviour |
|---|---|
| 1. Basic workload calculation | Calculates estimated input and output token costs using the selected model's rates. |
| 2. Monthly request scaling | Scales the estimate correctly when monthly request volume changes. |
| 3. Zero-token workload | Handles zero input and output tokens without producing invalid values. |
| 4. Model comparison | Calculates comparable estimates for multiple supported models using their configured rates. |
| 5. Downgrade optimization | Calculates the estimated effect of switching to a lower-cost model. |
| 6. Caching optimization | Applies the configured cache-hit assumption and calculates the resulting estimate. |
| 7. Routing optimization | Calculates the effect of routing eligible requests to a cheaper model. |
| 8. Invalid workload values | Rejects negative or otherwise invalid workload inputs instead of producing misleading estimates. |

## LLM extraction and validation tests

| Test | Expected behaviour |
|---|---|
| 9. Valid structured response | Accepts a valid Gemini response after schema validation. |
| 10. Invalid structured response | Rejects malformed or incomplete model output. |
| 11. Missing workload fields | Applies supported defaults or reports validation errors for required fields. |
| 12. Invalid numeric values | Rejects negative, non-finite, or incorrectly typed numeric values. |

## Manual verification

The following user flows should also be checked manually:

1. Open the landing page.
2. Submit a natural-language workload description.
3. Review and edit the extracted workload fields.
4. Submit a manually entered workload if extraction is unavailable.
5. View the cost comparison and optimization results.
6. Open a generated public report.
7. Test the application with optional persistence and email configuration disabled.

## Running tests

Run the following commands from the project root, using the scripts defined in `package.json`:

```bash
npm install
npm run test
npm run lint
npm run typecheck
npm run build
```

If a script is not defined in the project, use the corresponding package script or add it before relying on that command in CI.

## Limitations

Unit tests can verify arithmetic, validation, and deterministic optimization logic. They cannot prove that a cost estimate matches a provider's real invoice. Provider pricing, discounts, caching rules, and model availability can change, so pricing data must be reviewed separately.

## Test status

Update this section after executing the commands:

- Cost engine tests: [record actual result]
- LLM validation tests: [record actual result]
- Lint: [record actual result]
- Type checking: [record actual result]
- Production build: [record actual result]
