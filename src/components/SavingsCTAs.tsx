"use client";

import { useState, type FormEvent } from "react";
import type { CalculationResult } from "@/lib/engine/types";

function dollars(micros: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(micros / 1_000_000);
}

export function SavingsCTAs({ result }: { result: CalculationResult }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submitPriceDrop(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company, kind: "price_drop", honeypot: "" }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error ?? "Request failed.");
      setStatus("success");
      setMessage("You're on the list. We'll email you when prices for your stack change.");
    } catch {
      setStatus("error");
      setMessage("The signup could not be submitted. Please try again or email us directly.");
    }
  }

  if (result.highSavings) {
    return (
      <section className="mt-10 rounded-lg bg-blue-50 p-6">
        <h2 className="text-2xl font-bold">
          You could save {dollars(result.totalSavingsMicros)} per month
        </h2>
        <p className="mt-2 text-gray-800">
          That is over $1,000/month. Meterline can review your stack, committed-spend
          options, and routing to see whether more can be recovered.
        </p>
        <a
          href="mailto:hello@meterline.com?subject=Meterline%20call%20%E2%80%94%20Spendtrim%20report"
          className="mt-4 inline-block rounded-md bg-blue-700 px-5 py-3 font-semibold text-white"
        >
          Book a call with Meterline
        </a>
      </section>
    );
  }

  return (
    <section className="mt-10 rounded-lg border border-gray-300 p-6">
      <h2 className="text-2xl font-bold">
        {result.totalSavingsMicros === 0
          ? "This setup is already efficient"
          : "Savings are under $50/month"}
      </h2>
      <p className="mt-2 text-gray-800">
        {result.totalSavingsMicros === 0
          ? "We did not find a lever that reduces this setup. We are not inventing savings."
          : "This setup is already efficient. We are not inflating the numbers. Tell me when prices drop for my stack and I'll email you."}
      </p>
      <form onSubmit={submitPriceDrop} className="mt-4 grid max-w-xl gap-3 md:grid-cols-[1fr_1fr_auto]">
        <label className="text-sm font-medium">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
            placeholder="you@example.com"
          />
        </label>
        <label className="text-sm font-medium">
          Company (optional)
          <input
            type="text"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
          />
        </label>
        <button
          type="submit"
          disabled={status === "loading"}
          className="rounded-md bg-gray-900 px-4 py-2 text-white disabled:opacity-50"
        >
          {status === "loading" ? "Signing up…" : "Tell me when prices drop"}
        </button>
      </form>
      {status === "success" ? <p className="mt-3 text-sm text-green-800">{message}</p> : null}
      {status === "error" ? <p role="alert" className="mt-3 text-sm text-red-700">{message}</p> : null}
    </section>
  );
}