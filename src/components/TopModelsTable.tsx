import type { CalculationResult } from "@/lib/engine/types";

function dollars(micros: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(micros / 1_000_000);
}

export function TopModelsTable({ result }: { result: CalculationResult }) {
  return (
    <section className="mt-10 space-y-6">
      <h2 className="text-2xl font-semibold">Top-3 model options per line</h2>
      {result.lines.map((lineResult, index) => {
        const [first, second] = lineResult.topModels;
        return (
          <div key={index} className="rounded-lg border border-gray-200 p-4">
            <h3 className="font-semibold">
              {lineResult.line.modelId} · {lineResult.line.taskType}
            </h3>
            <table className="mt-3 w-full border-collapse text-sm">
              <thead>
                <tr className="text-left">
                  <th className="border p-2">Model</th>
                  <th className="border p-2">Tier</th>
                  <th className="border p-2">Est. monthly list cost</th>
                  <th className="border p-2">Trade-off</th>
                </tr>
              </thead>
              <tbody>
                {lineResult.topModels.map((model, modelIndex) => {
                  const recommended =
                    modelIndex === 1 && first?.modelId !== second?.modelId;
                  return (
                    <tr
                      key={model.modelId}
                      className={recommended ? "font-semibold" : undefined}
                    >
                      <td className="border p-2">
                        {model.modelName}
                        {recommended ? " (recommended base)" : ""}
                      </td>
                      <td className="border p-2">{model.tier}</td>
                      <td className="border p-2">
                        {dollars(model.estimatedMonthlyCostMicros)}
                      </td>
                      <td className="border p-2">{model.tradeOff}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
      })}
    </section>
  );
}