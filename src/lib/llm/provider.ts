export class LlmUnavailableError extends Error {}
export class LlmTimeoutError extends Error {}

export interface LlmRequest {
  system: string;
  user: string;
  maxTokens: number;
}

export interface LlmProvider {
  completeJson(request: LlmRequest): Promise<string>;
}

const OPENAI_COMPATIBLE: Record<string, string> = {
  openai: "https://api.openai.com/v1",
  groq: "https://api.groq.com/openai/v1",
  together: "https://api.together.ai/v1",
  deepseek: "https://api.deepseek.com",
  mistral: "https://api.mistral.ai/v1",
};

// JSON schema matching the intake workload output for structured generation.
const INTAKE_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    lines: {
      type: "array",
      items: {
        type: "object",
        properties: {
          modelId: { type: "string" },
          taskType: { type: "string" },
          qualityRequirement: { type: "string" },
          requestsMonth: { type: "number" },
          avgInputTokens: { type: "number" },
          avgOutputTokens: { type: "number" },
          repeatedPrefixShare: { type: "number" },
          batchEligibleShare: { type: "number" },
          inferred: {
            type: "object",
            properties: {
              modelId: { type: "boolean" },
              taskType: { type: "boolean" },
              qualityRequirement: { type: "boolean" },
              requestsMonth: { type: "boolean" },
              avgInputTokens: { type: "boolean" },
              avgOutputTokens: { type: "boolean" },
              repeatedPrefixShare: { type: "boolean" },
              batchEligibleShare: { type: "boolean" },
            },
            required: [
              "modelId",
              "taskType",
              "qualityRequirement",
              "requestsMonth",
              "avgInputTokens",
              "avgOutputTokens",
              "repeatedPrefixShare",
              "batchEligibleShare",
            ],
          },
          confidence: { type: "number" },
        },
        required: [
          "modelId",
          "taskType",
          "qualityRequirement",
          "requestsMonth",
          "avgInputTokens",
          "avgOutputTokens",
          "repeatedPrefixShare",
          "batchEligibleShare",
          "inferred",
          "confidence",
        ],
      },
    },
    summary: { type: "string" },
  },
  required: ["lines"],
};

function geminiRequestBody(request: LlmRequest, model: string): string {
  return JSON.stringify({
    systemInstruction: { parts: [{ text: request.system }] },
    contents: [{ role: "user", parts: [{ text: request.user }] }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: INTAKE_RESPONSE_SCHEMA,
      maxOutputTokens: request.maxTokens,
      temperature: 0,
    },
  });
}

export function createLlmProvider(): LlmProvider {
  if (process.env.LLM_ENABLED === "false") {
    throw new LlmUnavailableError("AI intake is disabled.");
  }
  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) {
    throw new LlmUnavailableError("AI intake is unavailable.");
  }
  const provider = process.env.LLM_PROVIDER ?? "gemini";
  const model = process.env.LLM_MODEL ?? "gemini-3.5-flash-lite";

  return {
    async completeJson(request: LlmRequest): Promise<string> {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12_000);

      try {
        if (provider === "gemini" || provider === "google") {
          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
            {
              method: "POST",
              headers: {
                "content-type": "application/json",
                "x-goog-api-key": apiKey,
              },
              body: geminiRequestBody(request, model),
              signal: controller.signal,
            },
          );
          if (!response.ok) {
            if (response.status === 429) {
              throw new LlmUnavailableError("LLM rate limited.");
            }
            throw new Error(`LLM request failed: ${response.status}`);
          }
          const payload = (await response.json()) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string }> };
            }>;
          };
          return (
            payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ??
            ""
          );
        }

        if (provider === "anthropic") {
          const response = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: {
              "content-type": "application/json",
              "x-api-key": apiKey,
              "anthropic-version": "2023-06-01",
            },
            body: JSON.stringify({
              model,
              max_tokens: request.maxTokens,
              system: request.system,
              messages: [{ role: "user", content: request.user }],
            }),
            signal: controller.signal,
          });
          if (!response.ok) throw new Error(`LLM request failed: ${response.status}`);
          const payload = (await response.json()) as {
            content?: Array<{ text?: string }>;
          };
          return payload.content?.map((item) => item.text ?? "").join("") ?? "";
        }

        const baseURL = OPENAI_COMPATIBLE[provider];
        if (!baseURL) throw new LlmUnavailableError("AI intake is unavailable.");

        const response = await fetch(`${baseURL}/chat/completions`, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: "system", content: request.system },
              { role: "user", content: request.user },
            ],
            temperature: 0,
            max_tokens: request.maxTokens,
            response_format: { type: "json_object" },
          }),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`LLM request failed: ${response.status}`);
        const payload = (await response.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        return payload.choices?.[0]?.message?.content ?? "";
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          throw new LlmTimeoutError("LLM request timed out.");
        }
        throw error;
      } finally {
        clearTimeout(timer);
      }
    },
  };
}