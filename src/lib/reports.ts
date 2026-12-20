import { nanoid } from "nanoid";
import type { CalculationResult } from "@/lib/engine/types";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function createReport(result: CalculationResult): Promise<string> {
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new Error("Report storage is not configured.");

  const id = nanoid(16);
  const { error } = await supabase.from("reports").insert({
    id,
    engine_version: result.engineVersion,
    current_total_micros: result.currentTotalMicros,
    optimized_total_micros: result.optimizedTotalMicros,
    total_savings_micros: result.totalSavingsMicros,
    annual_savings_micros: result.annualSavingsMicros,
    payload: result,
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
  return data.payload as CalculationResult;
}