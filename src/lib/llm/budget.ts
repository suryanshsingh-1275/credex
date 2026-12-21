import { getSupabaseAdmin } from "@/lib/db/client";

const memory = new Map<string, { reservedMicros: number; calls: number }>();

// Gemini per-1M token list prices for LLM intake reservation (checked 2026-12-20,
// https://ai.google.dev/pricing). Free-tier models (gemini-2.0-flash, gemini-1.5-flash)
// are free, so their reservation is $0; paid models reserve the worst case.
const GEMINI_MODEL_PRICES: Record<string, { inputPer1M: number; outputPer1M: number }> = {
  "gemini-2.0-flash": { inputPer1M: 0, outputPer1M: 0 },
  "gemini-1.5-flash": { inputPer1M: 0, outputPer1M: 0 },
  "gemini-2.5-flash": { inputPer1M: 0.075, outputPer1M: 0.3 },
  "gemini-2.5-pro": { inputPer1M: 1.25, outputPer1M: 5.0 },
  "gemini-2.0-flash-lite": { inputPer1M: 0, outputPer1M: 0 },
};

export function getGeminiModelPrice(
  model: string,
): { inputPer1M: number; outputPer1M: number } | null {
  return GEMINI_MODEL_PRICES[model] ?? null;
}

export function estimateGeminiCallMicros(
  model: string,
  maxInputTokens: number,
  maxOutputTokens: number,
): number {
  const price = getGeminiModelPrice(model);
  if (!price) {
    const usd = Number(process.env.LLM_CALL_RESERVE_USD ?? "0.01");
    const safeUsd = Number.isFinite(usd) && usd > 0 ? usd : 0.01;
    return Math.round(safeUsd * 1_000_000);
  }
  return Math.round(
    maxInputTokens * price.inputPer1M + maxOutputTokens * price.outputPer1M,
  );
}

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

function memoryAcquire(model = "gemini-2.0-flash"): { allowed: boolean; remainingMicros: number } {
  const cap = getDailyCapMicros();
  const reserve = estimateGeminiCallMicros(model, 2000, 1500);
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

export async function acquireAiBudgetAsync(model = "gemini-2.0-flash"): Promise<{
  allowed: boolean;
  remainingMicros: number;
}> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return memoryAcquire(model);

  const cap = getDailyCapMicros();
  const reserve = estimateGeminiCallMicros(model, 2000, 1500);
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

export function acquireAiBudget(model = "gemini-2.0-flash"): { allowed: boolean; remainingMicros: number } {
  return memoryAcquire(model);
}
