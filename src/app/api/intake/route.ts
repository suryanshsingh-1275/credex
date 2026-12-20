import { NextResponse } from "next/server";
import { z } from "zod";
import { extractIntake } from "@/lib/llm/intake";

const bodySchema = z.object({
  text: z.string().min(1).max(1500),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Describe your workload in 1-1500 characters." },
      { status: 400 },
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