import { describe, it, expect } from "vitest";
import { estimateGeminiCallMicros, getDailyCapMicros } from "@/lib/llm/budget";

describe("d2", () => {
  it("x", () => {
    process.env.DAILY_LLM_CAP_USD = "0.02";
    process.stdout.write(
      `CAP ${getDailyCapMicros()} EST ${estimateGeminiCallMicros("gemini-2.5-pro", 2000, 1500)}\n`,
    );
    expect(true).toBe(true);
  });
});