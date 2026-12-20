import { describe, expect, it } from "vitest";
import { parseExtraction, mapModelName } from "../src/lib/schemas/intake";
import { presets, workloadSchema } from "../src/lib/schemas/workload";

const validIntake = {
  lines: [
    {
      modelId: "gpt-5.6-terra",
      taskType: "chat",
      qualityRequirement: "good_enough",
      requestsMonth: 40000,
      avgInputTokens: 4000,
      avgOutputTokens: 350,
      repeatedPrefixShare: 35,
      batchEligibleShare: 0,
      inferred: {
        modelId: false,
        taskType: false,
        qualityRequirement: false,
        requestsMonth: true,
        avgInputTokens: true,
        avgOutputTokens: true,
        repeatedPrefixShare: true,
        batchEligibleShare: true,
      },
      confidence: 0.82,
    },
  ],
  summary: "Support bot with a long system prompt.",
};

describe("workload schema", () => {
  it("accepts a bundled preset", () => {
    const result = workloadSchema.safeParse(presets["support bot"]);
    expect(result.success).toBe(true);
  });

  it("rejects an unknown model id", () => {
    const line = {
      ...presets["support bot"].lines[0],
      modelId: "gpt-4o",
    };
    const result = workloadSchema.safeParse({ lines: [line] });
    expect(result.success).toBe(false);
  });

  it("rejects zero requests", () => {
    const line = {
      ...presets["support bot"].lines[0],
      requestsMonth: 0,
    };
    const result = workloadSchema.safeParse({ lines: [line] });
    expect(result.success).toBe(false);
  });
});

describe("intake extraction", () => {
  it("accepts valid JSON with inferred flags", () => {
    const result = parseExtraction(JSON.stringify(validIntake));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.lines[0]?.modelId).toBe("gpt-5.6-terra");
      expect(result.data.lines[0]?.inferred.requestsMonth).toBe(true);
    }
  });

  it("rejects malformed JSON", () => {
    const result = parseExtraction("Here is your data: { broken json ");
    expect(result.ok).toBe(false);
  });

  it("rejects missing fields", () => {
    const result = parseExtraction(JSON.stringify({ lines: [{}] }));
    expect(result.ok).toBe(false);
  });

  it("rejects out-of-range values", () => {
    const line = {
      ...validIntake.lines[0],
      requestsMonth: 200_000_000,
    };
    const result = parseExtraction(JSON.stringify({ lines: [line] }));
    expect(result.ok).toBe(false);
  });

  it("rejects an unknown model name", () => {
    const line = {
      ...validIntake.lines[0],
      modelId: "gpt-4o",
    };
    const result = parseExtraction(JSON.stringify({ lines: [line] }));
    expect(result.ok).toBe(false);
  });

  it("requires inferred flags", () => {
    const lineWithoutInferred = JSON.parse(
      JSON.stringify(validIntake.lines[0]),
    ) as Record<string, unknown>;
    delete lineWithoutInferred.inferred;
    const result = parseExtraction(
      JSON.stringify({ lines: [lineWithoutInferred] }),
    );
    expect(result.ok).toBe(false);
  });

  it("handles prose and code fences around JSON", () => {
    const result = parseExtraction(
      `Sure! Here is the extraction:\n\`\`\`json\n${JSON.stringify(validIntake)}\n\`\`\`\nHope that helps.`,
    );
    expect(result.ok).toBe(true);
  });

  it("maps known display names and rejects unknown ones", () => {
    expect(mapModelName("Claude Sonnet 5.5")).toBe("claude-sonnet-5.5");
    expect(mapModelName("gpt-4o")).toBeNull();
  });
});