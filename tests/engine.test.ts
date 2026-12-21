import { describe, expect, it } from "vitest";
import { calculateWorkload } from "../src/lib/engine/calculate";
import {
  batchSavingsFor,
  cachingSavingsFor,
  chooseDowngrade,
  estimateCostMicros,
  smallestForProvider,
} from "../src/lib/engine/levers";
import { getModel } from "../src/data/models";
import type { WorkloadLine } from "../src/lib/schemas/workload";
import { nightlyTaggingPreset, supportBotPreset } from "../src/lib/schemas/workload";

function line(overrides: Partial<WorkloadLine>): WorkloadLine {
  return {
    modelId: "gpt-5.6-sol",
    taskType: "chat",
    qualityRequirement: "good_enough",
    requestsMonth: 1000,
    avgInputTokens: 1000,
    avgOutputTokens: 500,
    repeatedPrefixShare: 0,
    batchEligibleShare: 0,
    ...overrides,
  };
}

describe("cost engine current cost", () => {
  it("matches hand-computed current cost", () => {
    const result = calculateWorkload([line({ modelId: "gpt-5.6-luna" })]);
    const luna = getModel("gpt-5.6-luna")!;
    const expected = Math.round(
      1000 * 1000 * luna.inputPer1M + 1000 * 500 * luna.outputPer1M,
    );
    expect(expected).toBe(800_000);
    expect(result.lines[0]?.currentCostMicros).toBe(expected);
  });

  it("never optimizes above current cost and never goes negative", () => {
    const cases = [
      line({}),
      line({ qualityRequirement: "must_stay_frontier", repeatedPrefixShare: 100, batchEligibleShare: 100 }),
      line({ modelId: "gpt-oss-120b", repeatedPrefixShare: 100, batchEligibleShare: 100 }),
      line({ avgInputTokens: 0, avgOutputTokens: 0 }),
    ];
    for (const input of cases) {
      const result = calculateWorkload([input]);
      const optimized = result.lines[0]?.optimizedCostMicros ?? 0;
      expect(optimized).toBeGreaterThanOrEqual(0);
      expect(optimized).toBeLessThanOrEqual(result.lines[0]?.currentCostMicros ?? 0);
    }
  });
});

describe("cost engine downgrade", () => {
  it("keeps a frontier model when the quality requires it", () => {
    const result = calculateWorkload([
      line({
        qualityRequirement: "must_stay_frontier",
        repeatedPrefixShare: 0,
        batchEligibleShare: 0,
      }),
    ]);
    const resultLine = result.lines[0]!;
    expect(resultLine.levers.some((lever) => lever.lever === "downgrade")).toBe(false);
    expect(resultLine.recommendedChange).toBe("Keep the current model.");
  });

  it("downgrades a non-frontier line to the cheapest acceptable model", () => {
    const input = line({ modelId: "gpt-5.6-sol" });
    const downgrade = chooseDowngrade(input, getModel("gpt-5.6-sol")!);
    expect(downgrade.changed).toBe(true);
    expect(downgrade.model.id).not.toBe("gpt-5.6-sol");
  });
});

describe("cost engine routing and caching", () => {
  it("applies the documented routing split", () => {
    const input = line({
      modelId: "gpt-5.6-sol",
      taskType: "code_generation",
      repeatedPrefixShare: 0,
      batchEligibleShare: 0,
    });
    const downgrade = chooseDowngrade(input, getModel("gpt-5.6-sol")!);
    const baseCost = estimateCostMicros(downgrade.model, input);
    const small = smallestForProvider(downgrade.model.provider)!;
    const smallCost = estimateCostMicros(small, input);
    const share = 0.3;
    const expectedRouting =
      baseCost - (Math.round((1 - share) * baseCost) + Math.round(share * smallCost));
    const result = calculateWorkload([input]);
    const routing = result.lines[0]?.levers.find((lever) => lever.lever === "routing");
    expect(routing).toBeDefined();
    expect(routing?.savingsMicros).toBe(expectedRouting);
  });

  it("uses the new model cache pricing after a downgrade, not the old model price", () => {
    const input = line({
      modelId: "gpt-5.6-sol",
      taskType: "code_generation",
      qualityRequirement: "good_enough",
      repeatedPrefixShare: 100,
      batchEligibleShare: 0,
    });
    const downgrade = chooseDowngrade(input, getModel("gpt-5.6-sol")!);
    const small = smallestForProvider(downgrade.model.provider)!;
    const repeatedInput = input.requestsMonth * input.avgInputTokens;
    const expected = cachingSavingsFor(
      [
        { model: downgrade.model, fraction: 0.7 },
        { model: small, fraction: 0.3 },
      ],
      repeatedInput,
    );
    const result = calculateWorkload([input]);
    const caching = result.lines[0]?.levers.find((lever) => lever.lever === "caching");
    expect(caching).toBeDefined();
    expect(caching?.savingsMicros).toBe(expected);
    const oldOnly = cachingSavingsFor(
      [{ model: getModel("gpt-5.6-sol")!, fraction: 1 }],
      repeatedInput,
    );
    expect(caching?.savingsMicros).not.toBe(oldOnly);
  });

  it("returns zero caching savings when the serving model has no cache price", () => {
    const portions = [{ model: getModel("gpt-oss-120b")!, fraction: 1 }];
    expect(cachingSavingsFor(portions, 1_000_000)).toBe(0);
    expect(batchSavingsFor(1_000_000, null)).toBe(0);
  });
});

describe("cost engine batch and commitment", () => {
  it("applies the batch discount to the batch-eligible share", () => {
    const input = line({
      modelId: "claude-haiku-5.5",
      taskType: "classification_extraction",
      qualityRequirement: "cheapest_that_works",
      repeatedPrefixShare: 0,
      batchEligibleShare: 100,
    });
    const result = calculateWorkload([input]);
    const resultLine = result.lines[0]!;
    const batch = resultLine.levers.find((lever) => lever.lever === "batch");
    expect(batch).toBeDefined();
    expect(batch?.savingsMicros).toBe(batchSavingsFor(resultLine.currentCostMicros, 0.5, 1));
  });

  it("scales batch savings by the batch-eligible share", () => {
    const full = calculateWorkload([
      line({
        modelId: "claude-haiku-5.5",
        taskType: "classification_extraction",
        qualityRequirement: "must_stay_frontier",
        repeatedPrefixShare: 0,
        batchEligibleShare: 100,
      }),
    ]);
    const half = calculateWorkload([
      line({
        modelId: "claude-haiku-5.5",
        taskType: "classification_extraction",
        qualityRequirement: "must_stay_frontier",
        repeatedPrefixShare: 0,
        batchEligibleShare: 50,
      }),
    ]);
    const fullBatch = full.lines[0]?.levers.find((lever) => lever.lever === "batch")?.savingsMicros ?? 0;
    const halfBatch = half.lines[0]?.levers.find((lever) => lever.lever === "batch")?.savingsMicros ?? 0;
    expect(halfBatch).toBe(batchSavingsFor(half.lines[0]!.currentCostMicros, 0.5, 0.5));
    expect(fullBatch).toBeGreaterThan(halfBatch);
  });

  it("applies the 20% committed discount last", () => {
    const input = line({
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixShare: 0,
      batchEligibleShare: 0,
    });
    const result = calculateWorkload([input]);
    const resultLine = result.lines[0]!;
    const committed = resultLine.levers[resultLine.levers.length - 1]!;
    expect(committed.lever).toBe("committed");
    expect(committed.savingsMicros).toBeGreaterThan(0);
    expect(resultLine.optimizedCostMicros).toBe(
      resultLine.currentCostMicros -
        resultLine.levers.reduce((sum, lever) => sum + lever.savingsMicros, 0),
    );
  });
});

describe("cost engine attribution and honesty", () => {
  it("sums lever savings exactly to total savings without double-counting", () => {
    const input = line({
      requestsMonth: 5000,
      avgInputTokens: 3000,
      avgOutputTokens: 800,
      repeatedPrefixShare: 60,
      batchEligibleShare: 40,
    });
    const result = calculateWorkload([input]);
    const resultLine = result.lines[0]!;
    const sum = resultLine.levers.reduce((sum, lever) => sum + lever.savingsMicros, 0);
    expect(sum).toBe(resultLine.currentCostMicros - resultLine.optimizedCostMicros);
    expect(result.totalSavingsMicros).toBe(
      result.lines.reduce((sum, item) => sum + (item.currentCostMicros - item.optimizedCostMicros), 0),
    );
  });

  it("returns an honest no-savings message for a zero-cost line", () => {
    const result = calculateWorkload([
      line({
        avgInputTokens: 0,
        avgOutputTokens: 0,
        qualityRequirement: "must_stay_frontier",
        repeatedPrefixShare: 0,
        batchEligibleShare: 0,
      }),
    ]);
    expect(result.totalSavingsMicros).toBe(0);
    expect(result.lowSavings).toBe(true);
    expect(result.noSavingsMessage).toBeTruthy();
  });

  it("scales annual savings by twelve and totals lines correctly", () => {
    const result = calculateWorkload([supportBotPreset.lines[0]!, nightlyTaggingPreset.lines[0]!]);
    expect(result.currentTotalMicros).toBe(
      result.lines.reduce((sum, item) => sum + item.currentCostMicros, 0),
    );
    expect(result.optimizedTotalMicros).toBe(
      result.lines.reduce((sum, item) => sum + item.optimizedCostMicros, 0),
    );
    expect(result.totalSavingsMicros).toBe(
      result.currentTotalMicros - result.optimizedTotalMicros,
    );
    expect(result.annualSavingsMicros).toBe(result.totalSavingsMicros * 12);
  });

  it("returns three distinct top model options per line", () => {
    const result = calculateWorkload([supportBotPreset.lines[0]!]);
    const topModels = result.lines[0]?.topModels ?? [];
    expect(topModels).toHaveLength(3);
    expect(new Set(topModels.map((model) => model.modelId)).size).toBe(3);
  });
});