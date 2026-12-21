import { z } from "zod";
import { NextResponse } from "next/server";
import { calculateWorkload } from "@/lib/engine/calculate";
import { createReport } from "@/lib/reports";
import { workloadLineSchema } from "@/lib/schemas/workload";
import { checkRateLimitAsync, LIMITS } from "@/lib/security/rateLimit";

const bodySchema = z.object({
  lines: z.array(workloadLineSchema).min(1).max(10),
});

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limit = await checkRateLimitAsync(request, LIMITS.reports, "reports");
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many reports created. Try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(Math.max(1, Math.ceil(limit.retryAfterMs / 1000))) },
      },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid workload." }, { status: 400 });
  }

  const result = calculateWorkload(parsed.data.lines);

  let id: string;
  try {
    id = await createReport(result);
  } catch {
    return NextResponse.json({ error: "Report storage is not configured." }, { status: 503 });
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
  return NextResponse.json({ id, url: `${siteUrl}/r/${id}` });
}
