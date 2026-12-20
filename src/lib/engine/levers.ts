import { getModel, type ModelPrice } from "@/data/models";
import { getAllowedModels } from "@/data/tiers";
import type { WorkloadLine } from "@/lib/schemas/workload";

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
  if (!cheapest || cheapest.id === baseModel.id) {
    return { model: baseModel, changed: false };
  }
  return { model: cheapest, changed: true };
}