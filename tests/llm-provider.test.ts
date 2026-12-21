import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createLlmProvider, LlmUnavailableError } from "@/lib/llm/provider";
import { extractIntake } from "@/lib/llm/intake";

const validJson = JSON.stringify({
  lines: [
    {
      modelId: "gemini-2.0-flash",
      taskType: "chat",
      qualityRequirement: "good_enough",
      requestsMonth: 1000,
      avgInputTokens: 500,
      avgOutputTokens: 200,
      repeatedPrefixShare: 40,
      batchEligibleShare: 0,
      inferred: {
        modelId: false,
        taskType: false,
        qualityRequirement: false,
        requestsMonth: false,
        avgInputTokens: false,
        avgOutputTokens: false,
        repeatedPrefixShare: false,
        batchEligibleShare: false,
      },
      confidence: 0.9,
    },
  ],
  summary: "test",
});

function mockFetchOnce(payload: unknown, status = 200): void {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload,
  }));
}

function geminiResponse(text: string): unknown {
  return {
    candidates: [{ content: { parts: [{ text }] } }],
  };
}

describe("llm provider", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.unstubAllGlobals();
    process.env.LLM_ENABLED = "true";
    process.env.LLM_PROVIDER = "gemini";
    process.env.LLM_API_KEY = "test-key";
    process.env.LLM_MODEL = "gemini-2.0-flash";
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.unstubAllGlobals();
  });

  it("returns the provider text on success", async () => {
    mockFetchOnce(geminiResponse(validJson));
    const provider = createLlmProvider();
    const text = await provider.completeJson({
      system: "sys",
      user: "usr",
      maxTokens: 500,
    });
    expect(text).toBe(validJson);
  });

  it("uses x-goog-api-key and never puts the key in the URL", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => geminiResponse(validJson),
    });
    vi.stubGlobal("fetch", fetchMock);
    const provider = createLlmProvider();
    await provider.completeJson({ system: "sys", user: "usr", maxTokens: 500 });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(String(url)).not.toContain("test-key");
    const headers = init.headers as Record<string, string>;
    expect(headers["x-goog-api-key"]).toBe("test-key");
  });

  it("sends a JSON response schema", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => geminiResponse(validJson),
    });
    vi.stubGlobal("fetch", fetchMock);
    const provider = createLlmProvider();
    await provider.completeJson({ system: "sys", user: "usr", maxTokens: 500 });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(init.body as string);
    expect(body.generationConfig.responseMimeType).toBe("application/json");
    expect(body.generationConfig.responseSchema.required).toContain("lines");
  });

  it("falls back to manual on malformed JSON", async () => {
    mockFetchOnce(geminiResponse("this is not json"));
    const result = await extractIntake("describe your workload");
    expect(result.ok).toBe(false);
  });

  it("falls back on 429", async () => {
    mockFetchOnce({ error: { message: "quota" } }, 429);
    const result = await extractIntake("describe your workload");
    expect(result.ok).toBe(false);
  });

  it("throws LlmUnavailableError when the key is missing", () => {
    delete process.env.LLM_API_KEY;
    expect(() => createLlmProvider()).toThrow(LlmUnavailableError);
  });
});