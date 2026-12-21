"use client";

import { useState, type FormEvent } from "react";
import { intakeToWorkload } from "@/lib/intake-workload";
import type { IntakeLine } from "@/lib/schemas/intake";
import { saveWorkload } from "@/lib/workload-storage";

type IntakeLinePreview = IntakeLine;

interface IntakeSuccess {
  ok: true;
  lines: IntakeLinePreview[];
  summary: string | null;
  attempts: number;
}

interface IntakeFailure {
  ok: false;
  reason?: string;
  message: string;
  fallback?: boolean;
}

type IntakeResponse = IntakeSuccess | IntakeFailure;

function hasInferredValues(line: IntakeLinePreview): boolean {
  return Object.values(line.inferred).some(Boolean);
}

export function IntakeForm() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [response, setResponse] = useState<IntakeResponse | null>(null);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");
    setResponse(null);

    try {
      const apiResponse = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const payload = (await apiResponse.json()) as IntakeResponse;

      if (!apiResponse.ok || !payload.ok) {
        setStatus("error");
        setMessage(
          (!payload.ok ? payload.message : undefined) ??
            "AI intake is unavailable. Fill in the form manually.",
        );
        return;
      }

      setStatus("success");
      setResponse(payload);
    } catch {
      setStatus("error");
      setMessage("AI intake is unavailable. Fill in the form manually.");
    }
  }

  function useExtracted() {
    if (!response || !response.ok) return;
    const workload = intakeToWorkload(response.lines);
    saveWorkload(workload);
    window.dispatchEvent(
      new CustomEvent("spendtrim:workload", {
        detail: { workload, inferred: response.lines.map((line) => line.inferred) },
      }),
    );
    document.getElementById("workload-form")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <section aria-labelledby="intake-heading" className="space-y-4">
      <h3 id="intake-heading" className="text-xl font-semibold">
        Or describe it in plain English
      </h3>
      <p className="text-sm text-gray-700">
        Tell us what you run in a sentence or two. AI intake is optional; if it fails or is
        unavailable, fill in the form manually. Nothing is sent unless you press the button.
      </p>
      <form onSubmit={submit} className="space-y-3">
        <label className="block text-sm font-medium">
          Workload description
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={1500}
            rows={4}
            required
            placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={status === "loading" || text.trim().length === 0}
            className="rounded-md bg-blue-700 px-4 py-2 font-semibold text-white disabled:opacity-50"
          >
            {status === "loading" ? "Extracting…" : "Extract my workload"}
          </button>
          <span className="text-sm text-gray-600">{text.length}/1500</span>
        </div>
      </form>

      {status === "success" && response && response.ok ? (
        <div className="space-y-3 rounded-lg bg-gray-50 p-4">
          <p role="status" className="text-sm text-gray-800">
            {response.summary ?? "Here is what I found."}
          </p>
          <ul className="space-y-2 text-sm">
            {response.lines.map((line, index) => (
              <li key={index} className="rounded-md bg-white p-3">
                <p className="font-semibold">
                  {line.modelId} · {line.taskType} ·{" "}
                  {line.requestsMonth.toLocaleString("en-US")} requests/month
                </p>
                {hasInferredValues(line) ? (
                  <p className="text-amber-950">
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold">
                      Inferred
                    </span>{" "}
                    Some fields were estimated. Review them below before you calculate.
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={useExtracted}
              className="rounded-md bg-gray-900 px-4 py-2 text-white"
            >
              Put these lines in the form
            </button>
            <button
              type="button"
              onClick={() => {
                setStatus("idle");
                setResponse(null);
                setText("");
              }}
              className="rounded-md border border-gray-300 px-4 py-2"
            >
              Edit description
            </button>
          </div>
        </div>
      ) : null}

      {status === "error" ? (
        <p role="alert" className="rounded-md bg-yellow-50 p-3 text-sm text-yellow-900">
          {message}
        </p>
      ) : null}
    </section>
  );
}