import { beforeEach, describe, expect, it } from "vitest";
import { acquireAiBudget, resetAiBudgetForTests } from "@/lib/ai-budget";

describe("AI budget", () => {
  beforeEach(() => {
    resetAiBudgetForTests();
    process.env.DAILY_LLM_CAP_USD = "0.02";
    process.env.LLM_CALL_RESERVE_USD = "0.01";
  });

  it("allows calls while the daily cap remains", () => {
    expect(acquireAiBudget().allowed).toBe(true);
  });

  it("blocks after the daily cap is exhausted", () => {
    expect(acquireAiBudget().allowed).toBe(true);
    expect(acquireAiBudget().allowed).toBe(true);
    expect(acquireAiBudget().allowed).toBe(false);
  });

  it("never allows a configured cap above $5/day", async () => {
    process.env.DAILY_LLM_CAP_USD = "99";
    const { getDailyCapUsd } = await import("@/lib/llm/budget");
    expect(getDailyCapUsd()).toBe(5);
  });
});