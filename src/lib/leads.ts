import { z } from "zod";
import { sendLeadConfirmation } from "@/lib/email";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const leadSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  company: z.string().trim().max(120).optional().default(""),
  kind: z.enum(["price_drop"]).default("price_drop"),
  honeypot: z.string().max(0).optional().default(""),
});

export type LeadInput = z.infer<typeof leadSchema>;

export async function saveLead(
  input: LeadInput,
): Promise<{ ok: boolean; error?: string }> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return { ok: false, error: "Lead capture is not configured yet." };

  const { error } = await supabase.from("leads").insert({
    email: input.email,
    company: input.company || null,
    kind: input.kind,
  });

  if (error && error.code !== "23505") {
    return { ok: false, error: "Could not save your signup. Please try again." };
  }

  if (!error) await sendLeadConfirmation(input.email);
  return { ok: true };
}