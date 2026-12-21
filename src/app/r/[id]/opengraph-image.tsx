import { ImageResponse } from "next/og";
import { getReport } from "@/lib/reports";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getReport(id);
  const annual = report ? report.annualSavingsMicros / 1_000_000 : 0;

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
          fontFamily: "sans-serif",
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
          <div style={{ fontSize: 28, opacity: 0.85 }}>Spendtrim</div>
          <div style={{ fontSize: 64, fontWeight: 700 }}>
            I could save ${annual.toFixed(0)}/yr on LLM costs
          </div>
          <div style={{ fontSize: 28, opacity: 0.9 }}>Check your stack · 60 seconds · free</div>
        </div>
      </div>
    ),
    size,
  );
}
