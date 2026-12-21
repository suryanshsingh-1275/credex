"use client";

import { useState, type FormEvent } from "react";
import type { CalculationResult } from "@/lib/engine/types";

function dollars(micros: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(micros / 1_000_000);
}

export function SavingsCTAs({
  result,
  reportId,
  reportUrl,
}: {
  result: CalculationResult;
  reportId?: string;
  reportUrl?: string;
}) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>, kind: "save_report" | "price_drop") {
    event.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          company,
          role,
          spendBand,
          kind,
          reportId,
          reportUrl,
          honeypot,
        }),
      });
      const payload = (await response.json()) as { error?: string; message?: string; emailSent?: boolean };
      if (!response.ok) throw new Error(payload.error ?? "Request failed.");
      setStatus("success");
      setMessage(
        payload.emailSent === false
          ? (payload.message ?? "Saved, but the email could not be sent.")
          : kind === "price_drop"
            ? "You're on the list. We'll email you when prices for your stack change."
            : "Check your inbox for the report link.",
      );
    } catch {
      setStatus("error");
      setMessage("The signup could not be submitted. Please try again.");
    }
  }

  const form = (kind: "save_report" | "price_drop", cta: string) => (
    <form onSubmit={(event) => submit(event, kind)} className="mt-4 grid max-w-3xl gap-3 md:grid-cols-2">
      <label className="text-sm font-medium">
        Email
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-1 w-full rounded-md border border-gray-400 px-3 py-2"
          placeholder="you@example.com"
        />
      </label>
      <label className="text-sm font-medium">
        Company (optional)
        <input
          type="text"
          value={company}
          onChange={(event) => setCompany(event.target.value)}
          className="mt-1 w-full rounded-md border border-gray-400 px-3 py-2"
        />
      </label>
      <label className="text-sm font-medium">
        Role (optional)
        <input
          type="text"
          value={role}
          onChange={(event) => setRole(event.target.value)}
          className="mt-1 w-full rounded-md border border-gray-400 px-3 py-2"
        />
      </label>
      <label className="text-sm font-medium">
        Monthly LLM spend (optional)
        <select
          value={spendBand}
          onChange={(event) => setSpendBand(event.target.value)}
          className="mt-1 w-full rounded-md border border-gray-400 px-3 py-2"
        >
          <option value="">Prefer not to say</option>
          <option value="under_1k">Under $1k</option>
          <option value="1k_5k">$1k–$5k</option>
          <option value="5k_20k">$5k–$20k</option>
          <option value="20k_plus">$20k+</option>
        </select>
      </label>
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(event) => setHoneypot(event.target.value)} />
        </label>
      </div>
      <button
        type="submit"
        disabled={status === "loading"}
        className="rounded-md bg-gray-900 px-4 py-2 font-semibold text-white disabled:opacity-50 md:col-span-2"
      >
        {status === "loading" ? "Saving…" : cta}
      </button>
    </form>
  );

  if (result.highSavings) {
    return (
      <section className="mt-10 rounded-lg bg-blue-50 p-6">
        <h2 className="text-2xl font-bold">
          You could save {dollars(result.totalSavingsMicros)} per month
        </h2>
        <p className="mt-2 text-gray-900">
          That is over $1,000/month. Meterline can review committed-spend and routing. The
          20% committed-capacity figure is an assumption, not a quote.
        </p>
        <a
          href="mailto:hello@meterline.com?subject=Meterline%20call%20%E2%80%94%20Spendtrim%20report"
          className="mt-4 inline-block rounded-md bg-blue-800 px-5 py-3 font-semibold text-white"
        >
          Book a call with Meterline
        </a>
        <p className="mt-6 text-sm font-medium text-gray-900">Save this report to email (asked after results).</p>
        {form("save_report", "Email me this report")}
        {status === "success" ? <p className="mt-3 text-sm text-green-900">{message}</p> : null}
        {status === "error" ? <p role="alert" className="mt-3 text-sm text-red-800">{message}</p> : null}
      </section>
    );
  }

  if (result.lowSavings) {
    return (
      <section className="mt-10 rounded-lg border border-gray-400 p-6">
        <h2 className="text-2xl font-bold">
          {result.totalSavingsMicros === 0
            ? "This setup is already efficient"
            : "Savings are under $50/month"}
        </h2>
        <p className="mt-2 text-gray-900">
          {result.noSavingsMessage ??
            "This setup is already efficient. We are not inventing savings."}
        </p>
        {form("price_drop", "Tell me when prices drop for my stack")}
        {status === "success" ? <p className="mt-3 text-sm text-green-900">{message}</p> : null}
        {status === "error" ? <p role="alert" className="mt-3 text-sm text-red-800">{message}</p> : null}
      </section>
    );
  }

  return (
    <section className="mt-10 rounded-lg border border-gray-400 p-6">
      <h2 className="text-2xl font-bold">Save this report</h2>
      <p className="mt-2 text-gray-900">
        Email is asked only after you have seen the numbers. The public URL never includes
        your email or company.
      </p>
      {form("save_report", "Email me this report")}
      {status === "success" ? <p className="mt-3 text-sm text-green-900">{message}</p> : null}
      {status === "error" ? <p role="alert" className="mt-3 text-sm text-red-800">{message}</p> : null}
    </section>
  );
}
