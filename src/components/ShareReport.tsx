"use client";

import { useState } from "react";
import type { CalculationResult } from "@/lib/engine/types";

export function ShareReport({
  result,
  onCreated,
}: {
  result: CalculationResult;
  onCreated?: (id: string, url: string) => void;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  async function createReport() {
    setStatus("loading");
    setError("");
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: result.lines.map((line) => line.line) }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { id?: string; url?: string; error?: string }
        | null;

      if (!response.ok || !payload?.url) {
        throw new Error(payload?.error ?? "Could not create report.");
      }

      setUrl(payload.url);
      setStatus("success");
      if (payload.id) onCreated?.(payload.id, payload.url);
    } catch {
      setStatus("error");
      setError("The report could not be shared. Please try again.");
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setError("Link copied.");
    } catch {
      setError("Copy the link manually.");
    }
  }

  return (
    <section className="mt-10 rounded-lg border border-gray-300 p-6">
      <h2 className="text-2xl font-bold">Share this result</h2>
      <p className="mt-2 text-gray-800">
        Create a public report link with no email, company, or workload details beyond the
        cost breakdown. Anyone with the link can view it.
      </p>
      <button
        type="button"
        onClick={createReport}
        disabled={status === "loading"}
        className="mt-4 rounded-md bg-gray-900 px-4 py-2 font-semibold text-white disabled:opacity-50"
      >
        {status === "loading" ? "Creating report…" : "Create public report"}
      </button>

      {status === "success" ? (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            readOnly
            value={url}
            onFocus={(event) => event.target.select()}
            className="w-full rounded-md border border-gray-300 px-3 py-2 sm:max-w-xl"
          />
          <button
            type="button"
            onClick={copyLink}
            className="rounded-md border border-gray-300 px-4 py-2"
          >
            Copy link
          </button>
        </div>
      ) : null}

      {status === "error" ? (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {status === "success" && error ? <p className="mt-2 text-sm text-gray-700">{error}</p> : null}
    </section>
  );
}