import { describe, expect, it } from "vitest";
import { calculateWorkload } from "@/lib/engine/calculate";
import { toPublicReport } from "@/lib/db/public-report";
import { supportBotPreset } from "@/lib/schemas/workload";

describe("public report serializer", () => {
  it("strips email and company keys from a tainted payload", () => {
    const result = calculateWorkload(supportBotPreset.lines);
    const tainted = {
      ...result,
      email: "person@example.com",
      company: "Acme",
      lines: result.lines.map((line) => ({
        ...line,
        email: "person@example.com",
        company: "Acme",
      })),
    };
    const publicReport = toPublicReport(tainted as typeof result);
    const json = JSON.stringify(publicReport);
    expect(json).not.toContain("person@example.com");
    expect(json).not.toContain("Acme");
    expect(json).not.toMatch(/"email"\s*:/);
    expect(json).not.toMatch(/"company"\s*:/);
    expect(publicReport.lines[0]?.line.modelId).toBe(supportBotPreset.lines[0]?.modelId);
    expect(publicReport.annualSavingsMicros).toBe(result.annualSavingsMicros);
  });
});
