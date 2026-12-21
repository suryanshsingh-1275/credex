import { describe, it, expect, beforeEach } from "vitest";
import { acquireAiBudget, resetAiBudgetForTests } from "@/lib/llm/budget";

describe("dbg", () => {
  beforeEach(() => {
    resetAiBudgetForTests();
    process.env.DAILY_LLM_CAP_USD = "0.02";
    process.env.LLM_CALL_RESERVE_USD = "0.01";
  });
  it("shows", () => {
    const a = acquireAiBudget("gemini-2.5-pro");
    const b = acquireAiBudget("gemini-2.5-pro");
    const c = acquireAiBudget("gemini-2.5-pro");
    process.stdout.write(`RESULT ${a.allowed} ${b.allowed} ${c.allowed}\n`);
    expect(true).toBe(true);
  });
});