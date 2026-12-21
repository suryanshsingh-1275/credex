import { nanoid } from "nanoid";
import type { CalculationResult } from "@/lib/engine/types";
import { getSupabaseAdmin } from "@/lib/db/client";
import { toPublicReport } from "@/lib/db/public-report";

export async function createReport(result: CalculationResult): Promise<string> {
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new Error("Report storage is not configured.");

  const id = nanoid(12);
  const payload = toPublicReport(result);
  const { error } = await supabase.from("reports").insert({
    id,
    engine_version: payload.engineVersion,
    current_total_micros: payload.currentTotalMicros,
    optimized_total_micros: payload.optimizedTotalMicros,
    total_savings_micros: payload.totalSavingsMicros,
    annual_savings_micros: payload.annualSavingsMicros,
    payload,
  });

  if (error) throw error;
  return id;
}

export async function getReport(id: string): Promise<CalculationResult | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("reports")
    .select("payload")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return toPublicReport(data.payload as CalculationResult);
}
