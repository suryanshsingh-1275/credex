import type { CalculationResult, LineResult } from "@/lib/engine/types";
import { requireModel, chooseDowngrade, estimateCostMicros } from "@/lib/engine/levers";
import { buildReason, buildTopModels } from "@/lib/engine/recommend";
import type { WorkloadLine } from "@/lib/schemas/workload";

export function calculateCurrentCostMicros(line: WorkloadLine): number {
  return estimateCostMicros(requireModel(line.modelId), line);
}

export function calculateWorkload(lines: WorkloadLine[]): CalculationResult {
  const results: LineResult[] = lines.map((line) => {
    const currentMicros = calculateCurrentCostMicros(line);
    const baseModel = requireModel(line.modelId);
    const downgrade = chooseDowngrade(line, baseModel);
    const optimizedMicros = downgrade.changed
      ? estimateCostMicros(downgrade.model, line)
      : currentMicros;
    const savings = Math.max(0, currentMicros - optimizedMicros);

    const levers = downgrade.changed
      ? [
          {
            lever: "downgrade" as const,
            savingsMicros: savings,
            description: `Downgraded ${baseModel.name} to ${downgrade.model.name}.`,
          },
        ]
      : [];

    return {
      line,
      currentCostMicros: currentMicros,
      optimizedCostMicros: optimizedMicros,
      recommendedChange: downgrade.changed
        ? `Use ${downgrade.model.name} instead of ${baseModel.name}.`
        : "Keep the current model.",
      levers,
      topModels: buildTopModels(line, baseModel, downgrade.model),
      reason: buildReason(
        line,
        baseModel,
        downgrade.model,
        downgrade.changed,
        savings,
      ),
      lowSavings: savings < 50_000_000,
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
    engineVersion: "1.0.0",
    highSavings: totalSavingsMicros > 1_000_000_000,
    lowSavings: totalSavingsMicros < 50_000_000,
    noSavingsMessage,
  };
}