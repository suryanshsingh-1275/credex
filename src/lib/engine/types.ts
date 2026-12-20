import type { ModelPrice } from "@/data/models";
import type { WorkloadLine } from "@/lib/schemas/workload";

export type LeverName = "downgrade" | "routing" | "caching" | "batch" | "committed";

export interface LeverContribution {
  lever: LeverName;
  savingsMicros: number;
  description: string;
  isCommitment?: boolean;
}

export interface TopModelOption {
  modelId: string;
  modelName: string;
  provider: ModelPrice["provider"];
  tier: ModelPrice["tier"];
  inputPer1M: number;
  outputPer1M: number;
  estimatedMonthlyCostMicros: number;
  tradeOff: string;
}

export interface LineResult {
  line: WorkloadLine;
  currentCostMicros: number;
  optimizedCostMicros: number;
  recommendedChange: string;
  levers: LeverContribution[];
  topModels: TopModelOption[];
  reason: string;
  lowSavings: boolean;
  noSavingsMessage?: string;
}

export interface CalculationResult {
  lines: LineResult[];
  currentTotalMicros: number;
  optimizedTotalMicros: number;
  totalSavingsMicros: number;
  annualSavingsMicros: number;
  engineVersion: string;
  highSavings: boolean;
  lowSavings: boolean;
  noSavingsMessage?: string;
}