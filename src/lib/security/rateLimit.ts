import { getSupabaseAdmin } from "@/lib/db/client";
import { getClientIp, hashIp } from "@/lib/security/ip";

export interface RateLimitRule {
  windowMs: number;
  max: number;
}

interface Bucket {
  count: number;
  resetAt: number;
}

const memory = new Map<string, Bucket>();

export function resetRateLimitForTests(): void {
  memory.clear();
}

export function hashKey(value: string): string {
  return hashIp(value);
}

function memoryCheck(
  key: string,
  rule: RateLimitRule,
): { allowed: boolean; retryAfterMs: number } {
  const now = Date.now();
  if (memory.size > 10_000) {
    for (const [bucketKey, bucket] of memory) {
      if (bucket.resetAt <= now) memory.delete(bucketKey);
    }
  }
  const existing = memory.get(key);
  if (!existing || existing.resetAt <= now) {
    memory.set(key, { count: 1, resetAt: now + rule.windowMs });
    return { allowed: true, retryAfterMs: 0 };
  }
  if (existing.count >= rule.max) {
    return { allowed: false, retryAfterMs: Math.max(0, existing.resetAt - now) };
  }
  existing.count += 1;
  return { allowed: true, retryAfterMs: 0 };
}

export async function checkRateLimitAsync(
  request: Request,
  rule: RateLimitRule,
  prefix: string,
): Promise<{ allowed: boolean; retryAfterMs: number }> {
  const key = `${prefix}:${hashIp(getClientIp(request))}`;
  const supabase = getSupabaseAdmin();
  if (!supabase) return memoryCheck(key, rule);

  const now = new Date();
  const { data } = await supabase
    .from("rate_limits")
    .select("count, reset_at")
    .eq("key", key)
    .maybeSingle();

  if (!data || new Date(data.reset_at as string).getTime() <= now.getTime()) {
    const resetAt = new Date(now.getTime() + rule.windowMs).toISOString();
    await supabase.from("rate_limits").upsert({
      key,
      count: 1,
      reset_at: resetAt,
    });
    return { allowed: true, retryAfterMs: 0 };
  }

  const count = Number(data.count);
  const resetAt = new Date(data.reset_at as string).getTime();
  if (count >= rule.max) {
    return { allowed: false, retryAfterMs: Math.max(0, resetAt - now.getTime()) };
  }

  await supabase
    .from("rate_limits")
    .update({ count: count + 1 })
    .eq("key", key);
  return { allowed: true, retryAfterMs: 0 };
}

export function checkRateLimit(
  request: Request,
  rule: RateLimitRule,
  prefix: string,
): { allowed: boolean; retryAfterMs: number } {
  const key = `${prefix}:${hashIp(getClientIp(request))}`;
  return memoryCheck(key, rule);
}

export const LIMITS = {
  intake: { windowMs: 60 * 60 * 1000, max: 5 },
  leads: { windowMs: 60 * 60 * 1000, max: 5 },
  reports: { windowMs: 60 * 60 * 1000, max: 20 },
} as const;
