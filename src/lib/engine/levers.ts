import { models, type ModelPrice } from "@/data/models";
import { getAllowedModels, type QualityRequirement, type TaskType } from "@/data/tiers";
import type { WorkloadLine } from "@/lib/schemas/workload";

function getModel(modelId: string): ModelPrice | undefined {
  return models.find((m) => m.id === modelId);
}

// Prices are USD per 1M tokens. Monthly dollars = requests * (in*inPrice + out*outPrice) / 1e6.
// Micro-dollars = dollars * 1e6, so the /1e6 and *1e6 cancel:
// micros = requests * inTokens * inputPer1M + requests * outTokens * outputPer1M.
export function estimateCostMicros(model: ModelPrice, line: WorkloadLine): number {
  return Math.round(
    line.requestsMonth * line.avgInputTokens * model.inputPer1M +
      line.requestsMonth * line.avgOutputTokens * model.outputPer1M,
  );
}

export function requireModel(modelId: string): ModelPrice {
  const model = getModel(modelId);
  if (!model) throw new Error(`Unknown model in catalog: ${modelId}`);
  return model;
}

export function chooseDowngrade(
  line: WorkloadLine,
  baseModel: ModelPrice,
): { model: ModelPrice; changed: boolean } {
  if (line.qualityRequirement === "must_stay_frontier") {
    return { model: baseModel, changed: false };
  }
  const allowed = getAllowedModels(line.taskType, line.qualityRequirement);
  if (allowed.length === 0) return { model: baseModel, changed: false };

  const baseCost = estimateCostMicros(baseModel, line);

  let cheapest: ModelPrice | null = null;
  let cheapestCost = Number.POSITIVE_INFINITY;
  for (const modelId of allowed) {
    const model = getModel(modelId);
    if (!model) continue;
    const cost = estimateCostMicros(model, line);
    if (cost < cheapestCost) {
      cheapest = model;
      cheapestCost = cost;
    }
  }
  if (!cheapest || cheapest.id === baseModel.id || cheapestCost >= baseCost) {
    return { model: baseModel, changed: false };
  }
  return { model: cheapest, changed: true };
}

const routingShares: Record<TaskType, Record<QualityRequirement, number>> = {
  chat: { must_stay_frontier: 0, good_enough: 0.6, cheapest_that_works: 0.8 },
  classification_extraction: {
    must_stay_frontier: 0,
    good_enough: 0.5,
    cheapest_that_works: 0.8,
  },
  summarisation: { must_stay_frontier: 0, good_enough: 0.4, cheapest_that_works: 0.7 },
  code_generation: { must_stay_frontier: 0, good_enough: 0.3, cheapest_that_works: 0.6 },
  rag_qa: { must_stay_frontier: 0, good_enough: 0.4, cheapest_that_works: 0.7 },
  agentic: { must_stay_frontier: 0, good_enough: 0.25, cheapest_that_works: 0.5 },
};

export function routingShareFor(line: WorkloadLine, model: ModelPrice): number {
  if (line.qualityRequirement === "must_stay_frontier") return 0;
  if (model.tier === "smallest") return 0;
  return routingShares[line.taskType][line.qualityRequirement] ?? 0;
}

export function smallestForProvider(
  provider: ModelPrice["provider"],
): ModelPrice | undefined {
  return models.find((model) => model.provider === provider && model.tier === "smallest");
}

export function routingCostFor(
  baseCostMicros: number,
  smallCostMicros: number,
  share: number,
): number {
  return Math.round((1 - share) * baseCostMicros + share * smallCostMicros);
}

export function cachingSavingsFor(
  portions: Array<{ model: ModelPrice; fraction: number }>,
  repeatedInputTokens: number,
): number {
  let total = 0;
  for (const portion of portions) {
    if (portion.model.cachedInputPer1M == null) continue;
    total +=
      portion.fraction *
      repeatedInputTokens *
      (portion.model.inputPer1M - portion.model.cachedInputPer1M);
  }
  return Math.round(total);
}

export function batchSavingsFor(
  costMicros: number,
  discount: number | null,
  eligibleShare = 1,
): number {
  if (discount == null || discount <= 0) return 0;
  const share = Math.min(1, Math.max(0, eligibleShare));
  return Math.round(costMicros * share * discount);
}