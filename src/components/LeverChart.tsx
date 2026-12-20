import type { CalculationResult, LeverName } from "@/lib/engine/types";

const LEVER_LABELS: Record<LeverName, string> = {
  downgrade: "Downgrade",
  routing: "Routing",
  caching: "Caching",
  batch: "Batch",
  committed: "Meterline commitment",
};

function dollars(micros: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(micros / 1_000_000);
}

export function LeverChart({ result }: { result: CalculationResult }) {
  const totals = new Map<LeverName, number>();
  let committed = 0;

  for (const line of result.lines) {
    for (const lever of line.levers) {
      if (lever.isCommitment) {
        committed += lever.savingsMicros;
        continue;
      }
      totals.set(lever.lever, (totals.get(lever.lever) ?? 0) + lever.savingsMicros);
    }
  }

  const entries = (["downgrade", "routing", "caching", "batch"] as const)
    .map((lever) => ({ lever, micros: totals.get(lever) ?? 0 }))
    .filter((entry) => entry.micros > 0);
  const max = Math.max(1, ...entries.map((entry) => entry.micros));

  return (
    <section className="mt-10 space-y-4">
      <h2 className="text-2xl font-semibold">Lever contributions</h2>
      <figure className="rounded-lg border border-gray-200 p-4">
        <svg
          viewBox="0 0 640 240"
          role="img"
          aria-label="Bar chart of monthly savings by lever, excluding the Meterline commitment"
          className="w-full"
        >
          {entries.map((entry, index) => {
            const y = index * 48;
            const barWidth = Math.max(2, (entry.micros / max) * 440);
            return (
              <g key={entry.lever}>
                <text x="0" y={y + 17} fontSize="14">
                  {LEVER_LABELS[entry.lever]}
                </text>
                <rect x={150} y={y} width={barWidth} height={24} fill="#2563eb" />
                <text x={160 + barWidth} y={y + 17} fontSize="12">
                  {dollars(entry.micros)}
                </text>
              </g>
            );
          })}
          {entries.length === 0 ? (
            <text x="0" y="120" fontSize="14">
              No lever savings this month.
            </text>
          ) : null}
        </svg>
        <p className="mt-2 text-sm text-gray-700">
          Meterline commitment shown separately: {dollars(committed)} per month.
        </p>
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-medium">
            Text alternative and full table
          </summary>
          <table className="mt-2 w-full border-collapse text-sm">
            <thead>
              <tr className="text-left">
                <th className="border p-2">Lever</th>
                <th className="border p-2">Monthly savings</th>
              </tr>
            </thead>
            <tbody>
              {(["downgrade", "routing", "caching", "batch", "committed"] as const).map(
                (lever) => (
                  <tr key={lever}>
                    <td className="border p-2">{LEVER_LABELS[lever]}</td>
                    <td className="border p-2">
                      {dollars(
                        lever === "committed"
                          ? committed
                          : (totals.get(lever) ?? 0),
                      )}
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </details>
      </figure>
    </section>
  );
}