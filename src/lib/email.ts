import { sendReportEmail } from "@/lib/email/report";

export async function sendLeadConfirmation(
  email: string,
  reportUrl?: string,
  kind: "save_report" | "price_drop" = "price_drop",
): Promise<boolean> {
  return sendReportEmail({ email, reportUrl, kind });
}