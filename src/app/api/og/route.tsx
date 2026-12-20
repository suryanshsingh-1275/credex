import { ImageResponse } from "next/og";
import { getReport } from "@/lib/reports";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return new Response("Missing report id", { status: 400 });

  const report = await getReport(id);
  if (!report) return new Response("Report not found", { status: 404 });

  const current = report.currentTotalMicros / 1_000_000;
  const optimized = report.optimizedTotalMicros / 1_000_000;
  const savings = report.totalSavingsMicros / 1_000_000;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: "#0f172a",
          color: "#ffffff",
          padding: 64,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ fontSize: 28, opacity: 0.8 }}>Spendtrim public report</div>
          <div style={{ fontSize: 68, fontWeight: 700 }}>Save ${savings.toFixed(2)}/month</div>
          <div style={{ fontSize: 32, opacity: 0.85 }}>
            {report.lines.length} lines · current ${current.toFixed(2)}/month → optimized $
            {optimized.toFixed(2)}/month
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}