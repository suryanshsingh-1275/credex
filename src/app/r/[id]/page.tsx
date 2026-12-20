import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getReport } from "@/lib/reports";

export const dynamic = "force-dynamic";

function dollars(micros: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(micros / 1_000_000);
}

function siteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);

  if (!report) return { title: "Report not found | Spendtrim" };

  const title = `Spendtrim report — save ${(report.totalSavingsMicros / 1_000_000).toFixed(2)}/month`;
  const description = `Current $${(report.currentTotalMicros / 1_000_000).toFixed(2)}/month, optimized $${(
    report.optimizedTotalMicros /
    1_000_000
  ).toFixed(2)}/month.`;
  const url = `${siteUrl()}/r/${id}`;
  const image = `${siteUrl()}/api/og?id=${id}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "article",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await getReport(id);

  if (!report) notFound();

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
        Public Spendtrim report
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight">Your LLM cost report</h1>
      <p className="mt-2 text-gray-700">
        This is an estimate from list prices and the assumptions shown by the engine, not a
        quote.
      </p>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm uppercase tracking-wide text-gray-600">Current monthly</p>
          <p className="text-2xl font-bold">{dollars(report.currentTotalMicros)}</p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm uppercase tracking-wide text-gray-600">Optimized monthly</p>
          <p className="text-2xl font-bold">{dollars(report.optimizedTotalMicros)}</p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm uppercase tracking-wide text-gray-600">Annual savings</p>
          <p className="text-2xl font-bold">{dollars(report.annualSavingsMicros)}</p>
        </div>
      </section>

      {report.noSavingsMessage ? (
        <p className="mt-4 rounded-md bg-yellow-50 p-3 text-sm">{report.noSavingsMessage}</p>
      ) : null}

      <section className="mt-8 space-y-4">
        <h2 className="text-2xl font-semibold">Per-line breakdown</h2>
        <ul className="space-y-4">
          {report.lines.map((lineResult, index) => (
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

      <p className="mt-8 text-sm text-gray-600">Engine version {report.engineVersion}.</p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/"
          className="rounded-md bg-blue-700 px-4 py-2 font-semibold text-white"
        >
          Calculate your own
        </Link>
      </div>
    </main>
  );
}