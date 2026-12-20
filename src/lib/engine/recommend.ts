import { models, type ModelPrice } from "@/data/models";
import { getAllowedModels } from "@/data/tiers";
import { estimateCostMicros } from "@/lib/engine/levers";
import type { WorkloadLine } from "@/lib/schemas/workload";
import type { TopModelOption } from "@/lib/engine/types";

function tradeOffFor(tier: ModelPrice["tier"]): string {
  switch (tier) {
    case "flagship":
      return "Highest quality; highest list price.";
    case "mid":
      return "Balanced quality and cost.";
    case "smallest":
      return "Lowest list price; verify quality for your task.";
  }
}

export function buildTopModels(
  line: WorkloadLine,
  baseModel: ModelPrice,
  recommendedModel: ModelPrice,
): TopModelOption[] {
  const byId = new Map<string, ModelPrice>();
  byId.set(baseModel.id, baseModel);
  byId.set(recommendedModel.id, recommendedModel);

  const providerSmallest = models.find(
    (model) => model.provider === baseModel.provider && model.tier === "smallest",
  );
  if (providerSmallest) byId.set(providerSmallest.id, providerSmallest);

  for (const modelId of getAllowedModels(line.taskType, line.qualityRequirement)) {
    if (byId.size >= 3) break;
    const model = models.find((candidate) => candidate.id === modelId);
    if (model) byId.set(model.id, model);
  }

  return [...byId.values()]
    .slice(0, 3)
    .map((model) => ({
      modelId: model.id,
      modelName: model.name,
      provider: model.provider,
      tier: model.tier,
      inputPer1M: model.inputPer1M,
      outputPer1M: model.outputPer1M,
      estimatedMonthlyCostMicros: estimateCostMicros(model, line),
      tradeOff: tradeOffFor(model.tier),
    }));
}

export function buildReason(
  line: WorkloadLine,
  baseModel: ModelPrice,
  recommendedModel: ModelPrice,
  changed: boolean,
  savingsMicros: number,
): string {
  if (!changed) {
    return `No downgrade: ${baseModel.name} already meets the ${line.qualityRequirement.replaceAll(
      "_",
      " ",
    )} requirement or is the cheapest acceptable option.`;
  }
  const dollars = (savingsMicros / 1_000_000).toFixed(2);
  return `Downgrading from ${baseModel.name} to ${recommendedModel.name} saves about $${dollars}/month at this line's token volume.`;
}