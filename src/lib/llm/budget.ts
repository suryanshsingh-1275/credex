import { getSupabaseAdmin } from "@/lib/db/client";

const memory = new Map<string, { reservedMicros: number; calls: number }>();

export function resetAiBudgetForTests(): void {
  memory.clear();
}

export function getDailyCapUsd(): number {
  const usd = Number(process.env.DAILY_LLM_CAP_USD ?? "2");
  const safe = Number.isFinite(usd) && usd > 0 ? usd : 2;
  return Math.min(safe, 5);
}

export function getDailyCapMicros(): number {
  return Math.round(getDailyCapUsd() * 1_000_000);
}

export function getReserveMicros(): number {
  const usd = Number(process.env.LLM_CALL_RESERVE_USD ?? "0.01");
  const safeUsd = Number.isFinite(usd) && usd > 0 ? usd : 0.01;
  return Math.round(safeUsd * 1_000_000);
}

function utcDayKey(now = new Date()): string {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
    .toISOString()
    .slice(0, 10);
}

function memoryAcquire(): { allowed: boolean; remainingMicros: number } {
  const cap = getDailyCapMicros();
  const reserve = getReserveMicros();
  const key = utcDayKey();
  let state = memory.get(key);
  if (!state) {
    state = { reservedMicros: 0, calls: 0 };
    memory.set(key, state);
  }
  const remaining = cap - state.reservedMicros;
  if (remaining < reserve) {
    return { allowed: false, remainingMicros: Math.max(0, remaining) };
  }
  state.reservedMicros += reserve;
  state.calls += 1;
  return { allowed: true, remainingMicros: cap - state.reservedMicros };
}

export async function acquireAiBudgetAsync(): Promise<{
  allowed: boolean;
  remainingMicros: number;
}> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return memoryAcquire();

  const cap = getDailyCapMicros();
  const reserve = getReserveMicros();
  const day = utcDayKey();

  const { data } = await supabase
    .from("llm_usage")
    .select("reserved_micro_usd, spend_micro_usd, calls")
    .eq("day", day)
    .maybeSingle();

  const reserved = Number(data?.reserved_micro_usd ?? 0);
  const remaining = cap - reserved;
  if (remaining < reserve) {
    return { allowed: false, remainingMicros: Math.max(0, remaining) };
  }

  const nextReserved = reserved + reserve;
  const nextCalls = Number(data?.calls ?? 0) + 1;
  await supabase.from("llm_usage").upsert({
    day,
    reserved_micro_usd: nextReserved,
    spend_micro_usd: Number(data?.spend_micro_usd ?? 0),
    calls: nextCalls,
  });
  return { allowed: true, remainingMicros: cap - nextReserved };
}

export function acquireAiBudget(): { allowed: boolean; remainingMicros: number } {
  return memoryAcquire();
}
