import type { ModelPrice } from "@/data/models";
import type { CalculationResult, LeverContribution, LineResult } from "@/lib/engine/types";
import {
  chooseDowngrade,
  estimateCostMicros,
  requireModel,
  routingShareFor,
  smallestForProvider,
} from "@/lib/engine/levers";
import { buildReason, buildTopModels } from "@/lib/engine/recommend";
import type { WorkloadLine } from "@/lib/schemas/workload";

// Lever order (waterfall so contributions sum to total savings, no double-count):
// 1. Downgrade: pick the cheapest catalog model whose MODEL_TIERS placement meets
//    this line's quality requirement. must_stay_frontier never downgrades. The
//    chosen model is the BASE for later levers.
// 2. Routing: split easy traffic to that provider's smallest model. Default
//    shares live in routingShareFor (0% if frontier or already smallest).
// 3. Prompt caching: apply to the repeated-prefix share of INPUT tokens using
//    the cache price of the models that actually serve traffic after 1-2.
//    Never use the replaced model's cache price.
// 4. Batch: apply the provider's published batch discount only to the
//    batch-eligible share of remaining spend. We do not stack an extra cache
//    discount on the same tokens: cache is applied first, then batch on what
//    is left. Official pages we fetched did not confirm stacking cache+batch
//    on one request, so we refuse to invent a stacked rate.
// 5. Committed capacity: flat 20% Meterline discount on remaining list spend.

interface Portion {
  model: ModelPrice;
  fraction: number;
  costMicros: number;
}

const round = (value: number): number => Math.round(value);

export function calculateCurrentCostMicros(line: WorkloadLine): number {
  return estimateCostMicros(requireModel(line.modelId), line);
}

export function calculateWorkload(lines: WorkloadLine[]): CalculationResult {
  const results: LineResult[] = lines.map((line) => {
    const currentMicros = calculateCurrentCostMicros(line);
    const baseModel = requireModel(line.modelId);
    const downgrade = chooseDowngrade(line, baseModel);
    const model = downgrade.model;
    const cost = downgrade.changed ? estimateCostMicros(model, line) : currentMicros;

    const levers: LeverContribution[] = [];
    if (downgrade.changed) {
      levers.push({
        lever: "downgrade",
        savingsMicros: currentMicros - cost,
        description: `Downgraded ${baseModel.name} to ${model.name}.`,
      });
    }

    let portions: Portion[] = [{ model, fraction: 1, costMicros: cost }];
    let routingModel: ModelPrice | null = null;
    let routingPercent = 0;
    const share = routingShareFor(line, model);
    const small = smallestForProvider(model.provider);
    if (share > 0 && small && small.id !== model.id) {
      const smallCost = estimateCostMicros(small, line);
      portions = [
        { model, fraction: 1 - share, costMicros: round((1 - share) * cost) },
        { model: small, fraction: share, costMicros: round(share * smallCost) },
      ];
      const routingCost = portions[0].costMicros + portions[1].costMicros;
      levers.push({
        lever: "routing",
        savingsMicros: cost - routingCost,
        description: `Routed ${Math.round(share * 100)}% of easy traffic to ${small.name}.`,
      });
      routingModel = small;
      routingPercent = Math.round(share * 100);
    }

    const repeatedInput =
      line.requestsMonth * line.avgInputTokens * (line.repeatedPrefixShare / 100);
    let cachingSavings = 0;
    for (const portion of portions) {
      if (portion.model.cachedInputPer1M == null) continue;
      const saving = round(
        portion.fraction * repeatedInput * (portion.model.inputPer1M - portion.model.cachedInputPer1M),
      );
      if (saving > 0) {
        portion.costMicros -= saving;
        cachingSavings += saving;
      }
    }
    if (cachingSavings > 0) {
      levers.push({
        lever: "caching",
        savingsMicros: cachingSavings,
        description: `Applied prompt caching to ${line.repeatedPrefixShare}% of repeated input on the models serving the traffic.`,
      });
    }

    const batchShare = Math.min(1, Math.max(0, line.batchEligibleShare / 100));
    let batchSavings = 0;
    for (const portion of portions) {
      if (portion.model.batchDiscount == null || portion.model.batchDiscount <= 0) continue;
      if (batchShare <= 0) continue;
      const saving = round(portion.costMicros * batchShare * portion.model.batchDiscount);
      if (saving > 0) {
        portion.costMicros -= saving;
        batchSavings += saving;
      }
    }
    if (batchSavings > 0) {
      levers.push({
        lever: "batch",
        savingsMicros: batchSavings,
        description: `Applied the provider's batch price to ${line.batchEligibleShare}% of remaining spend after caching; cache and batch are not stacked on the same tokens.`,
      });
    }

    const remaining = portions.reduce((sum, portion) => sum + portion.costMicros, 0);
    const commitmentSavings = round(remaining * 0.2);
    const optimizedMicros = remaining - commitmentSavings;
    levers.push({
      lever: "committed",
      savingsMicros: commitmentSavings,
      description:
        "Meterline committed-capacity discount: 20% off remaining spend.",
      isCommitment: true,
    });

    const leverSavings = levers.reduce((sum, lever) => sum + lever.savingsMicros, 0);
    const clampedSavings = Math.min(leverSavings, currentMicros);
    if (clampedSavings !== leverSavings) {
      const committed = levers[levers.length - 1];
      committed.savingsMicros -= leverSavings - clampedSavings;
    }
    const finalOptimized = currentMicros - clampedSavings;
    const lineSavings = currentMicros - finalOptimized;

    const recommendedChange = downgrade.changed
      ? `Use ${model.name} instead of ${baseModel.name}.`
      : routingModel
        ? `Keep ${model.name} and route ${routingPercent}% of easy traffic to ${routingModel.name}.`
        : "Keep the current model.";

    return {
      line,
      currentCostMicros: currentMicros,
      optimizedCostMicros: finalOptimized,
      recommendedChange,
      levers,
      topModels: buildTopModels(line, baseModel, model),
      reason: buildReason(
        line,
        baseModel,
        model,
        levers,
        currentMicros,
        finalOptimized,
      ),
      lowSavings: lineSavings < 50_000_000,
      noSavingsMessage:
        lineSavings === 0
          ? "This line is already efficient; no lever reduces cost."
          : lineSavings < 50_000_000
            ? "This line's savings are under $50/month."
            : undefined,
    };
  });

  const currentTotalMicros = results.reduce(
    (sum, result) => sum + result.currentCostMicros,
    0,
  );
  const optimizedTotalMicros = results.reduce(
    (sum, result) => sum + result.optimizedCostMicros,
    0,
  );
  const totalSavingsMicros = Math.max(0, currentTotalMicros - optimizedTotalMicros);
  const noSavingsMessage =
    totalSavingsMicros === 0
      ? "This setup is already efficient; no lever reduces cost."
      : totalSavingsMicros < 50_000_000
        ? "Savings are under $50/month. This setup is already efficient; the numbers are not inflated."
        : undefined;

  return {
    lines: results,
    currentTotalMicros,
    optimizedTotalMicros,
    totalSavingsMicros,
    annualSavingsMicros: totalSavingsMicros * 12,
    engineVersion: "1.1.0",
    highSavings: totalSavingsMicros > 1_000_000_000,
    lowSavings: totalSavingsMicros < 50_000_000,
    noSavingsMessage,
  };
}