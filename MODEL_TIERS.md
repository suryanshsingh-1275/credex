# Model Tiers and Selection Strategy

## Purpose

Spendtrim compares models based on the requirements of a workload rather than assuming that the most expensive model is always the best choice.

The model catalogue is organised by task suitability and relative capability. The tiers are intended to help users understand which models may be appropriate for a workload. They are not a universal ranking of model intelligence.

## Tier 1 — Simple and high-volume tasks

**Typical workloads:**
- Classification
- Extraction
- Short summaries
- Basic transformations
- Structured responses with limited reasoning

For these tasks, a smaller or lower-cost model may be sufficient. Using a premium reasoning model for every request can increase costs without providing a meaningful improvement.

## Tier 2 — General-purpose application tasks

**Typical workloads:**
- Conversational assistants
- General question answering
- Standard coding assistance
- Content generation
- Multi-step instructions with moderate complexity

This tier is intended for workloads where quality and cost both matter. A balanced general-purpose model is often a reasonable starting point.

## Tier 3 — Complex reasoning and high-stakes application logic

**Typical workloads:**
- Complex coding tasks
- Multi-step reasoning
- Difficult analysis
- Long or nuanced instructions
- Tasks where errors have a higher impact

More capable models may be appropriate here, but their additional cost should be justified by measurable improvements in the target task.

## Selection considerations

Spendtrim should consider more than the model's advertised capability:

1. **Input price:** Cost per unit of input tokens.
2. **Output price:** Cost per unit of generated tokens.
3. **Task suitability:** Whether the model is appropriate for the workload.
4. **Latency:** Whether the model can meet the application's response-time requirements.
5. **Context window:** Whether it can handle the expected prompt and conversation size.
6. **Provider availability:** Whether the model is available through the relevant API and region.
7. **Reliability:** Whether the model performs consistently for the target task.

## Important limitations

A tier is a planning aid, not a guarantee of quality. Model performance varies by task, prompt, evaluation method, and provider implementation.

The model IDs and prices used by the application should be taken from the project's actual model catalogue and checked against official provider documentation. A model should not be added to the application merely because it appears in a general comparison or benchmark.

Before making a production recommendation, developers should evaluate candidate models on representative workload examples and compare both output quality and cost.
