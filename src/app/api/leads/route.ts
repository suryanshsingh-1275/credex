import { NextResponse } from "next/server";
import { leadSchema, saveLead } from "@/lib/leads";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = leadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  if (parsed.data.honeypot) {
    return NextResponse.json({ ok: true });
  }

  const limit = checkRateLimit(request, { windowMs: 60 * 60 * 1000, max: 5 }, "leads");
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many signups. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(Math.max(1, Math.ceil(limit.retryAfterMs / 1000))) },
      },
    );
  }

  const result = await saveLead(parsed.data);
  if (!result.ok) {
    return NextResponse.json({ error: result.error ?? "Could not submit your signup." }, {
      status: 503,
    });
  }

  return NextResponse.json({ ok: true });
}