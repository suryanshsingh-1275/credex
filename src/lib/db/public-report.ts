import type { CalculationResult, LineResult } from "@/lib/engine/types";

const PII_KEYS = new Set([
  "email",
  "company",
  "role",
  "spendBand",
  "spend_band",
  "name",
  "phone",
]);

function stripRecord(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripRecord);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (PII_KEYS.has(key)) continue;
      out[key] = stripRecord(nested);
    }
    return out;
  }
  return value;
}

function publicLine(line: LineResult) {
  return {
    modelId: line.line.modelId,
    taskType: line.line.taskType,
    qualityRequirement: line.line.qualityRequirement,
    requestsMonth: line.line.requestsMonth,
    avgInputTokens: line.line.avgInputTokens,
    avgOutputTokens: line.line.avgOutputTokens,
    repeatedPrefixShare: line.line.repeatedPrefixShare,
    batchEligibleShare: line.line.batchEligibleShare,
    currentCostMicros: line.currentCostMicros,
    optimizedCostMicros: line.optimizedCostMicros,
    recommendedChange: line.recommendedChange,
    levers: line.levers,
    topModels: line.topModels,
    reason: line.reason,
    lowSavings: line.lowSavings,
    noSavingsMessage: line.noSavingsMessage,
  };
}

export function toPublicReport(result: CalculationResult): CalculationResult {
  const cleaned = stripRecord(result) as unknown as CalculationResult;
  return {
    ...cleaned,
    lines: cleaned.lines.map((line) => {
      const { email, company, ...rest } = line as LineResult & {
        email?: string;
        company?: string;
      };
      return {
        ...rest,
        line: {
          modelId: line.line.modelId,
          taskType: line.line.taskType,
          qualityRequirement: line.line.qualityRequirement,
          requestsMonth: line.line.requestsMonth,
          avgInputTokens: line.line.avgInputTokens,
          avgOutputTokens: line.line.avgOutputTokens,
          repeatedPrefixShare: line.line.repeatedPrefixShare,
          batchEligibleShare: line.line.batchEligibleShare,
        },
      };
    }),
  };
}

export function assertNoPii(payload: unknown): void {
  const json = JSON.stringify(payload);
  if (/"email"\s*:/.test(json) || /"company"\s*:/.test(json)) {
    throw new Error("Public report payload must not include email or company.");
  }
}

export { publicLine };
