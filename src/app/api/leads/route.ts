import { NextResponse } from "next/server";
import { leadSchema, saveLead } from "@/lib/leads";
import { checkRateLimitAsync, LIMITS } from "@/lib/security/rateLimit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = leadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  if (parsed.data.honeypot) {
    return NextResponse.json({ ok: true, emailSent: true });
  }

  const limit = await checkRateLimitAsync(request, LIMITS.leads, "leads");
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

  return NextResponse.json({
    ok: true,
    emailSent: result.emailSent,
    message: result.emailSent
      ? undefined
      : "Saved. We could not send the email just now; your report link still works.",
  });
}
