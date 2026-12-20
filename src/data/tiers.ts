export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic";

export type QualityRequirement = "must_stay_frontier" | "good_enough" | "cheapest_that_works";

export interface TierPlacement {
  taskType: TaskType;
  quality: QualityRequirement;
  modelIds: string[];
  evidenceUrl: string;
  notes: string;
}

export const tierPlacements: TierPlacement[] = [
  {
    taskType: "chat",
    quality: "must_stay_frontier",
    modelIds: ["gpt-5.6-sol", "claude-fable-5.2"],
    evidenceUrl: "https://lmarena.ai/",
    notes: "Frontier-only chat; the engine skips downgrade when the requirement is must_stay_frontier.",
  },
  {
    taskType: "chat",
    quality: "good_enough",
    modelIds: ["gpt-5.6-terra", "claude-sonnet-5.5"],
    evidenceUrl: "https://artificialanalysis.com/",
    notes: "Strong general chat with lower cost than the frontier tier.",
  },
  {
    taskType: "chat",
    quality: "cheapest_that_works",
    modelIds: ["gpt-5.6-luna", "claude-haiku-5.5", "gemini-4-helium"],
    evidenceUrl: "https://console.groq.com/docs/models",
    notes: "Cheap enough for high-volume conversational traffic where a small quality loss is acceptable.",
  },
  {
    taskType: "classification_extraction",
    quality: "must_stay_frontier",
    modelIds: ["gpt-5.6-sol", "claude-fable-5.2"],
    evidenceUrl: "https://docs.anthropic.com/en/docs/about-claude/models",
    notes: "Extraction errors are costly; keep frontier quality when the requirement says so.",
  },
  {
    taskType: "classification_extraction",
    quality: "good_enough",
    modelIds: ["gpt-5.6-terra", "claude-sonnet-5.5"],
    evidenceUrl: "https://ai.google.dev/gemini-api/docs/models",
    notes: "Reliable structured extraction at a lower price than frontier.",
  },
  {
    taskType: "classification_extraction",
    quality: "cheapest_that_works",
    modelIds: ["gpt-5.6-luna", "gemini-4-helium"],
    evidenceUrl: "https://docs.mistral.ai/getting-started/models",
    notes: "Small models can classify short fields when the schema is tight.",
  },
  {
    taskType: "summarisation",
    quality: "must_stay_frontier",
    modelIds: ["claude-fable-5.2", "gpt-5.6-sol"],
    evidenceUrl: "https://lmarena.ai/",
    notes: "Long-context summarization benefits from frontier reasoning.",
  },
  {
    taskType: "summarisation",
    quality: "good_enough",
    modelIds: ["claude-sonnet-5.5", "gemini-4-neon"],
    evidenceUrl: "https://artificialanalysis.com/",
    notes: "Good summaries for routine internal documentation.",
  },
  {
    taskType: "summarisation",
    quality: "cheapest_that_works",
    modelIds: ["gpt-5.6-luna", "gemini-4-helium", "mistral-5-nano"],
    evidenceUrl: "https://home.cloud.groq.io/pricing",
    notes: "Short summaries and tags can use the smallest tier.",
  },
  {
    taskType: "code_generation",
    quality: "must_stay_frontier",
    modelIds: ["claude-fable-5.2", "gpt-5.6-sol"],
    evidenceUrl: "https://console.groq.com/docs/models",
    notes: "Code generation and agentic coding keep frontier quality when required.",
  },
  {
    taskType: "code_generation",
    quality: "good_enough",
    modelIds: ["claude-sonnet-5.5", "gpt-5.6-terra"],
    evidenceUrl: "https://docs.anthropic.com/en/docs/about-claude/models",
    notes: "Strong coding at a lower price for routine feature work.",
  },
  {
    taskType: "code_generation",
    quality: "cheapest_that_works",
    modelIds: ["gpt-5.6-luna", "claude-haiku-5.5"],
    evidenceUrl: "https://ai.google.dev/gemini-api/docs/models",
    notes: "Boilerplate and tests can use a small model with human review.",
  },
  {
    taskType: "rag_qa",
    quality: "must_stay_frontier",
    modelIds: ["gemini-4-carbon", "gpt-5.6-sol"],
    evidenceUrl: "https://lmarena.ai/",
    notes: "Grounding and multi-hop QA need frontier reasoning when accuracy is critical.",
  },
  {
    taskType: "rag_qa",
    quality: "good_enough",
    modelIds: ["gemini-4-neon", "claude-sonnet-5.5"],
    evidenceUrl: "https://artificialanalysis.com/",
    notes: "Good retrieval answers for internal knowledge work.",
  },
  {
    taskType: "rag_qa",
    quality: "cheapest_that_works",
    modelIds: ["gemini-4-helium", "gpt-5.6-luna"],
    evidenceUrl: "https://docs.mistral.ai/getting-started/models",
    notes: "Short factual answers can use a small model with retrieval context.",
  },
  {
    taskType: "agentic",
    quality: "must_stay_frontier",
    modelIds: ["claude-fable-5.2", "gpt-5.6-sol"],
    evidenceUrl: "https://www.anthropic.com/pricing",
    notes: "Multi-step tool use and long-horizon agents need frontier reliability.",
  },
  {
    taskType: "agentic",
    quality: "good_enough",
    modelIds: ["claude-sonnet-5.5", "gpt-5.6-terra"],
    evidenceUrl: "https://developers.openai.com/api/docs/pricing.md",
    notes: "Routine agentic tasks can run on a strong mid-tier model.",
  },
  {
    taskType: "agentic",
    quality: "cheapest_that_works",
    modelIds: ["gpt-5.6-luna", "claude-haiku-5.5"],
    evidenceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    notes: "Simple tool loops and classification steps can use a small model.",
  },
];

export function getAllowedModels(
  taskType: TaskType,
  quality: QualityRequirement,
): string[] {
  return (
    tierPlacements.find(
      (placement) => placement.taskType === taskType && placement.quality === quality,
    )?.modelIds ?? []
  );
}