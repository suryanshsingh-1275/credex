import type { IntakeLine } from "@/lib/schemas/intake";
import type { Workload } from "@/lib/schemas/workload";

export function intakeToWorkload(lines: IntakeLine[]): Workload {
  return {
    lines: lines.map((line) => ({
      modelId: line.modelId,
      taskType: line.taskType,
      qualityRequirement: line.qualityRequirement,
      requestsMonth: line.requestsMonth,
      avgInputTokens: line.avgInputTokens,
      avgOutputTokens: line.avgOutputTokens,
      repeatedPrefixShare: line.repeatedPrefixShare,
      batchEligibleShare: line.batchEligibleShare,
    })),
  };
}