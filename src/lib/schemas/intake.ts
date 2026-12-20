import { z } from "zod";
import { getModel } from "@/data/models";
import { taskTypeSchema, qualityRequirementSchema } from "@/lib/schemas/workload";

const inferredFlagsSchema = z.object({
  modelId: z.boolean(),
  taskType: z.boolean(),
  qualityRequirement: z.boolean(),
  requestsMonth: z.boolean(),
  avgInputTokens: z.boolean(),
  avgOutputTokens: z.boolean(),
  repeatedPrefixShare: z.boolean(),
  batchEligibleShare: z.boolean(),
});

export const intakeLineSchema = z.object({
  modelId: z.string().min(1),
  taskType: taskTypeSchema,
  qualityRequirement: qualityRequirementSchema,
  requestsMonth: z.number().int().positive().max(100_000_000),
  avgInputTokens: z.number().int().nonnegative().max(10_000_000),
  avgOutputTokens: z.number().int().nonnegative().max(100_000),
  repeatedPrefixShare: z.number().min(0).max(100),
  batchEligibleShare: z.number().min(0).max(100),
  inferred: inferredFlagsSchema,
  confidence: z.number().min(0).max(1),
});

export const intakeOutputSchema = z.object({
  lines: z.array(intakeLineSchema).min(1).max(10),
  summary: z.string().max(500).optional(),
});

export type IntakeLine = z.infer<typeof intakeLineSchema>;
export type IntakeOutput = z.infer<typeof intakeOutputSchema>;

const displayNames: Record<string, string> = {
  "gpt-5.6-sol": "gpt-5.6-sol",
  "gpt-5.6-terra": "gpt-5.6-terra",
  "gpt-5.6-luna": "gpt-5.6-luna",
  "claude-fable-5.2": "claude-fable-5.2",
  "claude-sonnet-5.5": "claude-sonnet-5.5",
  "claude-haiku-5.5": "claude-haiku-5.5",
  "gemini-4-carbon": "gemini-4-carbon",
  "gemini-4-neon": "gemini-4-neon",
  "gemini-4-helium": "gemini-4-helium",
  "mistral-large-4": "mistral-large-4",
  "mistral-5-flash": "mistral-5-flash",
  "mistral-5-nano": "mistral-5-nano",
  "deepseek-v4-pro": "deepseek-v4-pro",
  "deepseek-flash": "deepseek-flash",
  "deepseek-v4-flash": "deepseek-v4-flash",
  "gpt-oss-120b": "gpt-oss-120b",
  "gpt-oss-20b": "gpt-oss-20b",
  "llama-3.1-8b-instant": "llama-3.1-8b-instant",
};

export function mapModelName(raw: string): string | null {
  const value = raw.trim();
  if (getModel(value)) return value;
  const normalized = value.toLowerCase().replace(/[^a-z0-9]+/g, "");
  for (const [id, name] of Object.entries(displayNames)) {
    const candidate = name.toLowerCase().replace(/[^a-z0-9]+/g, "");
    if (normalized === candidate) return id;
  }
  return null;
}

export function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fenced ? fenced[1] : trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end <= start) {
    throw new Error("No JSON object found in model output.");
  }
  return JSON.parse(candidate.slice(start, end + 1));
}

export type ParseResult =
  | { ok: true; data: IntakeOutput }
  | { ok: false; error: string };

export function parseExtraction(text: string): ParseResult {
  let raw: unknown;
  try {
    raw = extractJson(text);
  } catch {
    return { ok: false, error: "Model output was not valid JSON." };
  }
  const parsed = intakeOutputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid extraction shape." };
  }
  const lines = parsed.data.lines.map((line) => {
    const mapped = mapModelName(line.modelId);
    if (!mapped) return { ...line, modelId: "" };
    return { ...line, modelId: mapped };
  });
  const invalid = lines.some((line) => line.modelId === "");
  if (invalid) {
    return { ok: false, error: "Model output contained an unknown model name." };
  }
  return { ok: true, data: { ...parsed.data, lines } };
}