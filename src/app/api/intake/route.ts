import { NextResponse } from "next/server";
import { z } from "zod";
import { acquireAiBudgetAsync } from "@/lib/llm/budget";
import { extractIntake } from "@/lib/llm/intake";
import { checkRateLimitAsync, LIMITS } from "@/lib/security/rateLimit";

const bodySchema = z.object({
  text: z.string().min(1).max(1500),
});

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rateLimit = await checkRateLimitAsync(request, LIMITS.intake, "intake");
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { ok: false, message: "Too many intake requests. Try again in an hour.", fallback: true },
      {
        status: 429,
        headers: { "Retry-After": String(Math.max(1, Math.ceil(rateLimit.retryAfterMs / 1000))) },
      },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Describe your workload in 1-1500 characters." },
      { status: 400 },
    );
  }

  const model = process.env.LLM_MODEL ?? "gemini-3.5-flash-lite";
  const budget = await acquireAiBudgetAsync(model);
  if (!budget.allowed) {
    return NextResponse.json(
      {
        ok: false,
        reason: "budget",
        message: "AI intake paused for today. Fill in the form manually.",
        fallback: true,
      },
      { status: 200 },
    );
  }

  const result = await extractIntake(parsed.data.text);

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        reason: result.reason,
        message: result.message,
        fallback: true,
      },
      { status: 200 },
    );
  }

  return NextResponse.json({
    ok: true,
    lines: result.data.lines,
    summary: result.data.summary ?? null,
    attempts: result.attempts,
  });
}