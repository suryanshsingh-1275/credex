import { z } from "zod";
import { sendReportEmail } from "@/lib/email/report";
import { getSupabaseAdmin } from "@/lib/db/client";
import { isHoneypotTriggered } from "@/lib/security/honeypot";

export const leadSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  company: z.string().trim().max(120).optional().default(""),
  role: z.string().trim().max(80).optional().default(""),
  spendBand: z
    .union([z.enum(["under_1k", "1k_5k", "5k_20k", "20k_plus"]), z.literal("")])
    .optional(),
  kind: z.enum(["save_report", "price_drop"]).default("save_report"),
  reportId: z.string().max(32).optional(),
  honeypot: z.string().max(120).optional().default(""),
});

function reportLink(id?: string): string | undefined {
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  return site && id && /^[\w-]{12}$/.test(id) ? `${site}/r/${id}` : undefined;
}

export type LeadInput = z.infer<typeof leadSchema>;

export async function saveLead(
  input: LeadInput,
): Promise<{ ok: boolean; emailSent: boolean; error?: string }> {
  if (isHoneypotTriggered(input.honeypot)) {
    return { ok: true, emailSent: true };
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) return { ok: false, emailSent: false, error: "Lead capture is not configured yet." };

  const row = {
    email: input.email,
    company: input.company || null,
    role: input.role || null,
    spend_band: input.spendBand || null,
    kind: input.kind,
    price_drop: input.kind === "price_drop",
    report_id: input.reportId || null,
  };

  let { error } = await supabase.from("leads").insert(row);
  if (error && row.report_id) {
    const retry = await supabase.from("leads").insert({ ...row, report_id: null });
    error = retry.error;
  }

  if (error && error.code !== "23505") {
    return { ok: false, emailSent: false, error: "Could not save your signup. Please try again." };
  }

  const emailSent = await sendReportEmail({
    email: input.email,
    // Built on the server so nobody can email an arbitrary link from our domain.
    reportUrl: reportLink(input.reportId),
    kind: input.kind,
  });
  return { ok: true, emailSent };
}