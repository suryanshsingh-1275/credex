const budgets = new Map<string, { spentMicros: number }>();

export function resetAiBudgetForTests(): void {
  budgets.clear();
}

export function getDailyCapMicros(): number {
  const usd = Number(process.env.DAILY_LLM_CAP_USD ?? "2");
  const safeUsd = Number.isFinite(usd) && usd > 0 ? usd : 2;
  return Math.round(safeUsd * 1_000_000);
}

export function getReserveMicros(): number {
  const usd = Number(process.env.LLM_CALL_RESERVE_USD ?? "0.01");
  const safeUsd = Number.isFinite(usd) && usd > 0 ? usd : 0.01;
  return Math.round(safeUsd * 1_000_000);
}

export function acquireAiBudget(): { allowed: boolean; remainingMicros: number } {
  const cap = getDailyCapMicros();
  const reserve = getReserveMicros();
  const now = new Date();
  const day = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const key = String(day);

  if (budgets.size > 100) {
    for (const [bucketKey, bucket] of budgets) {
      if (bucketKey < key) budgets.delete(bucketKey);
    }
  }

  let state = budgets.get(key);
  if (!state) {
    state = { spentMicros: 0 };
    budgets.set(key, state);
  }

  const remaining = cap - state.spentMicros;
  if (remaining < reserve) {
    return { allowed: false, remainingMicros: Math.max(0, remaining) };
  }

  state.spentMicros += reserve;
  return { allowed: true, remainingMicros: cap - state.spentMicros };
}