"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useState } from "react";
import { TopModelsTable } from "@/components/TopModelsTable";
import { ShareReport } from "@/components/ShareReport";
import { SavingsCTAs } from "@/components/SavingsCTAs";
import { calculateWorkload } from "@/lib/engine/calculate";
import type { CalculationResult } from "@/lib/engine/types";
import { loadWorkload } from "@/lib/workload-storage";

const LeverChart = dynamic(
  () => import("@/components/LeverChart").then((mod) => mod.LeverChart),
  {
    ssr: false,
    loading: () => <p role="status">Loading chart…</p>,
  },
);

function dollars(micros: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(micros / 1_000_000);
}

export default function ResultsPage() {
  const [result] = useState<CalculationResult | null>(() =>
    typeof window !== "undefined" ? calculateWorkload(loadWorkload().lines) : null,
  );
  const [share, setShare] = useState<{ id?: string; url?: string }>({});

  if (!result) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12">
        <p role="status">Loading your result…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Your Spendtrim result</h1>
        <Link href="/" className="rounded-md border border-gray-300 px-4 py-2">
          Edit your workload
        </Link>
      </div>

      <section aria-live="polite" className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm uppercase tracking-wide text-gray-600">Current monthly</p>
          <p className="text-2xl font-bold">{dollars(result.currentTotalMicros)}</p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm uppercase tracking-wide text-gray-600">Optimized monthly</p>
          <p className="text-2xl font-bold">{dollars(result.optimizedTotalMicros)}</p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm uppercase tracking-wide text-gray-600">Annual savings</p>
          <p className="text-2xl font-bold">{dollars(result.annualSavingsMicros)}</p>
        </div>
      </section>

      {result.noSavingsMessage ? (
        <p className="mt-4 rounded-md bg-yellow-50 p-3 text-sm">{result.noSavingsMessage}</p>
      ) : null}

      <section className="mt-8 space-y-4">
        <h2 className="text-2xl font-semibold">Per-line breakdown</h2>
        <ul className="space-y-4">
          {result.lines.map((lineResult, index) => (
            <li key={index} className="rounded-lg border border-gray-200 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold">
                  {lineResult.line.modelId} · {lineResult.line.taskType}
                </h3>
                <p className="text-sm text-gray-700">
                  Current {dollars(lineResult.currentCostMicros)}/month · optimized{" "}
                  {dollars(lineResult.optimizedCostMicros)}/month · saves{" "}
                  {dollars(
                    lineResult.currentCostMicros - lineResult.optimizedCostMicros,
                  )}
                  /month
                </p>
              </div>
              <p className="mt-2 text-gray-800">{lineResult.reason}</p>
              <p className="mt-1 text-sm text-gray-700">{lineResult.recommendedChange}</p>
              {lineResult.levers.length > 0 ? (
                <ul className="mt-2 list-disc pl-5 text-sm text-gray-700">
                  {lineResult.levers.map((lever) => (
                    <li key={lever.lever}>
                      {lever.description} Saves {dollars(lever.savingsMicros)}/month.
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <LeverChart result={result} />
      <TopModelsTable result={result} />
      <ShareReport result={result} onCreated={(id, url) => setShare({ id, url })} />
      <SavingsCTAs result={result} reportId={share.id} reportUrl={share.url} />

      <p className="mt-8 text-sm text-gray-600">
        Engine version {result.engineVersion}. This is an estimate from list prices and
        the assumptions shown in the UI, not a quote.
      </p>
    </main>
  );
}