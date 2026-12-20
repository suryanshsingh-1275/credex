import { Resend } from "resend";

export async function sendLeadConfirmation(email: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  try {
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from: process.env.EMAIL_FROM ?? "Spendtrim <reports@spendtrim.app>",
      to: email,
      subject: "You're on the Spendtrim price-drop list",
      text: "You're on the list. We'll email you when prices for your stack change. — Spendtrim",
    });
    return true;
  } catch {
    return false;
  }
}