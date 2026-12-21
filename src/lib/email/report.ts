import { Resend } from "resend";

export async function sendReportEmail(options: {
  email: string;
  reportUrl?: string;
  kind: "save_report" | "price_drop" | "meterline_call";
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  const reportLine = options.reportUrl
    ? `Your Spendtrim report: ${options.reportUrl}`
    : "Open Spendtrim and calculate again to create a shareable report.";

  const subject =
    options.kind === "price_drop"
      ? "You're on the Spendtrim price-drop list"
      : options.kind === "meterline_call"
        ? "Meterline call request received"
        : "Your Spendtrim LLM cost report";

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.EMAIL_FROM ?? "Spendtrim <reports@spendtrim.app>",
      to: options.email,
      subject,
      text: `${reportLine}\n\nWe do not put your email or company on the public report page.\n\n— Spendtrim`,
    });
    return !error;
  } catch {
    return false;
  }
}
