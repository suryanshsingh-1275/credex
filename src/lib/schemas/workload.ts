import { z } from "zod";
import { getModel } from "@/data/models";
import type { QualityRequirement, TaskType } from "@/data/tiers";

export const taskTypeSchema = z.enum([
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic",
]);

export const qualityRequirementSchema = z.enum([
  "must_stay_frontier",
  "good_enough",
  "cheapest_that_works",
]);

export const workloadLineSchema = z
  .object({
    modelId: z.string().min(1),
    taskType: taskTypeSchema,
    qualityRequirement: qualityRequirementSchema,
    requestsMonth: z.number().int().positive().max(100_000_000),
    avgInputTokens: z.number().int().nonnegative().max(10_000_000),
    avgOutputTokens: z.number().int().nonnegative().max(100_000),
    repeatedPrefixShare: z.number().min(0).max(100),
    batchEligibleShare: z.number().min(0).max(100),
  })
  .refine((line) => Boolean(getModel(line.modelId)), {
    message: "Choose a model from the catalog.",
    path: ["modelId"],
  });

export const workloadSchema = z.object({
  lines: z.array(workloadLineSchema).min(1).max(10),
});

export type Workload = z.infer<typeof workloadSchema>;
export type WorkloadLine = z.infer<typeof workloadLineSchema>;
export type TaskTypeEnum = TaskType;
export type QualityRequirementEnum = QualityRequirement;

export const supportBotPreset: Workload = {
  lines: [
    {
      modelId: "gpt-5.6-terra",
      taskType: "chat",
      qualityRequirement: "good_enough",
      requestsMonth: 40_000,
      avgInputTokens: 4_000,
      avgOutputTokens: 350,
      repeatedPrefixShare: 35,
      batchEligibleShare: 0,
    },
  ],
};

export const nightlyTaggingPreset: Workload = {
  lines: [
    {
      modelId: "claude-haiku-5.5",
      taskType: "classification_extraction",
      qualityRequirement: "cheapest_that_works",
      requestsMonth: 200_000,
      avgInputTokens: 600,
      avgOutputTokens: 20,
      repeatedPrefixShare: 80,
      batchEligibleShare: 100,
    },
  ],
};

export const presets: Record<"support bot" | "nightly tagging", Workload> = {
  "support bot": supportBotPreset,
  "nightly tagging": nightlyTaggingPreset,
};