import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShareButtons } from "@/components/ShareButtons";
import { getReport } from "@/lib/reports";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function dollars(micros: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(micros / 1_000_000);
}

function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);

  if (!report) return { title: "Report not found | Spendtrim" };

  const annual = Math.round(report.annualSavingsMicros / 1_000_000);
  const title = `I could save $${annual.toLocaleString("en-US")}/yr on LLM costs`;
  const description = `Current ${dollars(report.currentTotalMicros)}/month → ${dollars(
    report.optimizedTotalMicros,
  )}/month with Spendtrim. Models, volumes, and savings only — no email.`;
  const url = `${siteUrl()}/r/${id}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "article",
      images: [{ url: `${url}/opengraph-image`, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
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

  const url = `${siteUrl()}/r/${id}`;

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-800">
        Public Spendtrim report
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight">
        I could save {dollars(report.annualSavingsMicros)}/yr on LLM costs
      </h1>
      <p className="mt-2 text-gray-700">
        Public snapshot of models, volumes, and savings. Email and company are never stored
        on this page. List prices plus the stated 20% Meterline committed-capacity assumption.
      </p>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-gray-300 p-4">
          <p className="text-sm uppercase tracking-wide text-gray-700">Current monthly</p>
          <p className="text-3xl font-bold">{dollars(report.currentTotalMicros)}</p>
        </div>
        <div className="rounded-lg border border-gray-300 p-4">
          <p className="text-sm uppercase tracking-wide text-gray-700">Optimized monthly</p>
          <p className="text-3xl font-bold">{dollars(report.optimizedTotalMicros)}</p>
        </div>
        <div className="rounded-lg border border-gray-300 p-4">
          <p className="text-sm uppercase tracking-wide text-gray-700">Annual savings</p>
          <p className="text-3xl font-bold">{dollars(report.annualSavingsMicros)}</p>
        </div>
      </section>

      {report.noSavingsMessage ? (
        <p className="mt-4 rounded-md bg-yellow-50 p-3 text-sm text-yellow-950">
          {report.noSavingsMessage}
        </p>
      ) : null}

      <section className="mt-8 space-y-4">
        <h2 className="text-2xl font-semibold">Per-line breakdown</h2>
        <ul className="space-y-4">
          {report.lines.map((lineResult, index) => (
            <li key={index} className="rounded-lg border border-gray-300 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold">
                  {lineResult.line.modelId} · {lineResult.line.taskType}
                </h3>
                <p className="text-sm text-gray-800">
                  {lineResult.line.requestsMonth.toLocaleString("en-US")} req/month · current{" "}
                  {dollars(lineResult.currentCostMicros)}/month · saves{" "}
                  {dollars(lineResult.currentCostMicros - lineResult.optimizedCostMicros)}
                  /month
                </p>
              </div>
              <p className="mt-2 text-gray-900">{lineResult.reason}</p>
            </li>
          ))}
        </ul>
      </section>

      <ShareButtons url={url} annualSavingsMicros={report.annualSavingsMicros} />

      <p className="mt-8 text-sm text-gray-700">Engine version {report.engineVersion}.</p>

      <Link
        href="/"
        className="mt-8 inline-block rounded-md bg-blue-800 px-4 py-3 font-semibold text-white focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-blue-800"
      >
        Run your own in 60 seconds
      </Link>
    </main>
  );
}
