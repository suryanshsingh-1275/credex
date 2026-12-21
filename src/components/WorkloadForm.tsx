"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { models } from "@/data/models";
import { calculateWorkload } from "@/lib/engine/calculate";
import { estimateCostMicros } from "@/lib/engine/levers";
import type { CalculationResult } from "@/lib/engine/types";
import { loadWorkload, saveWorkload } from "@/lib/workload-storage";
import type { IntakeLine } from "@/lib/schemas/intake";
import {
  presets,
  workloadSchema,
  type Workload,
  type WorkloadLine,
} from "@/lib/schemas/workload";

const taskLabels: Record<WorkloadLine["taskType"], string> = {
  chat: "Chat",
  classification_extraction: "Classification / extraction",
  summarisation: "Summarisation",
  code_generation: "Code generation",
  rag_qa: "RAG / QA",
  agentic: "Agentic",
};

const qualityLabels: Record<WorkloadLine["qualityRequirement"], string> = {
  must_stay_frontier: "Must stay frontier",
  good_enough: "Good enough",
  cheapest_that_works: "Cheapest that works",
};

const emptyLine = (): WorkloadLine => ({
  modelId: "gpt-5.6-terra",
  taskType: "chat",
  qualityRequirement: "good_enough",
  requestsMonth: 1000,
  avgInputTokens: 1000,
  avgOutputTokens: 500,
  repeatedPrefixShare: 0,
  batchEligibleShare: 0,
});

function currentCostForLine(line: WorkloadLine): number {
  const model = models.find((candidate) => candidate.id === line.modelId);
  return model ? estimateCostMicros(model, line) : 0;
}

function dollars(micros: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(micros / 1_000_000);
}

function NumberField({
  id,
  label,
  value,
  onChange,
  min,
  max,
  step,
  error,
  inferred,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  error?: string;
  inferred?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {inferred ? (
          <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-950">
            Inferred
          </span>
        ) : null}
      </label>
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(event) => onChange(event.target.value === "" ? 0 : Number(event.target.value))}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  children,
  error,
  inferred,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
  error?: string;
  inferred?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {inferred ? (
          <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-950">
            Inferred
          </span>
        ) : null}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
      >
        {children}
      </select>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function WorkloadForm() {
  const router = useRouter();
  const [workload, setWorkload] = useState<Workload>(() =>
    typeof window !== "undefined" ? loadWorkload() : presets["support bot"],
  );
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [inferred, setInferred] = useState<Array<IntakeLine["inferred"] | undefined>>([]);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    saveWorkload(workload);
  }, [workload]);

  useEffect(() => {
    function onExtracted(event: Event) {
      const detail = (event as CustomEvent).detail as {
        workload: Workload;
        inferred?: Array<IntakeLine["inferred"]>;
      };
      if (!detail?.workload) return;
      setWorkload(detail.workload);
      setInferred(detail.inferred ?? []);
      setResult(null);
      setErrors({});
    }
    window.addEventListener("spendtrim:workload", onExtracted);
    return () => window.removeEventListener("spendtrim:workload", onExtracted);
  }, []);

  function updateLine(index: number, patch: Partial<WorkloadLine>) {
    setWorkload((current) => ({
      lines: current.lines.map((line, lineIndex) =>
        lineIndex === index ? { ...line, ...patch } : line,
      ),
    }));
    setResult(null);
  }

  function addLine() {
    setWorkload((current) => ({ lines: [...current.lines, emptyLine()] }));
    setResult(null);
  }

  function removeLine(index: number) {
    setWorkload((current) => ({
      lines: current.lines.filter((_, lineIndex) => lineIndex !== index),
    }));
    setResult(null);
  }

  function applyPreset(name: "support bot" | "nightly tagging") {
    setWorkload(presets[name]);
    setErrors({});
    setResult(null);
  }

  function handleCalculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = workloadSchema.safeParse(workload);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        nextErrors[issue.path.join(".")] = issue.message;
      }
      setErrors(nextErrors);
      setResult(null);
      formRef.current?.reportValidity();
      return;
    }
    setErrors({});
    saveWorkload(parsed.data);
    setResult(calculateWorkload(parsed.data.lines));
    router.push("/results");
  }

  const errorFor = (lineIndex: number, field: keyof WorkloadLine) =>
    errors[`lines.${lineIndex}.${field}`];

  return (
    <form
      id="workload-form"
      ref={formRef}
      onSubmit={handleCalculate}
      noValidate
      className="space-y-8"
    >
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => applyPreset("support bot")}
          className="rounded-md bg-gray-900 px-4 py-2 text-white"
        >
          Load support bot preset
        </button>
        <button
          type="button"
          onClick={() => applyPreset("nightly tagging")}
          className="rounded-md border border-gray-300 px-4 py-2"
        >
          Load nightly tagging preset
        </button>
        <button
          type="button"
          onClick={addLine}
          className="rounded-md border border-gray-300 px-4 py-2"
        >
          Add line
        </button>
      </div>

      {workload.lines.map((line, lineIndex) => (
        <fieldset
          key={`line-${lineIndex}`}
          className="space-y-4 rounded-lg border border-gray-200 p-4"
        >
          <legend className="text-lg font-semibold">Line {lineIndex + 1}</legend>
          {inferred[lineIndex] ? (
            <p className="text-sm text-amber-950">
              Fields marked <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold">Inferred</span>{" "}
              came from AI intake. Edit anything before you calculate.
            </p>
          ) : null}
          <div className="grid gap-4 md:grid-cols-2">
            <SelectField
              id={`model-${lineIndex}`}
              label="Model"
              value={line.modelId}
              onChange={(value) => updateLine(lineIndex, { modelId: value })}
              error={errorFor(lineIndex, "modelId")}
              inferred={inferred[lineIndex]?.modelId}
            >
              {models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name} ({model.provider})
                </option>
              ))}
            </SelectField>

            <SelectField
              id={`task-${lineIndex}`}
              label="Task type"
              value={line.taskType}
              onChange={(value) =>
                updateLine(lineIndex, { taskType: value as WorkloadLine["taskType"] })
              }
              error={errorFor(lineIndex, "taskType")}
              inferred={inferred[lineIndex]?.taskType}
            >
              {(Object.keys(taskLabels) as WorkloadLine["taskType"][]).map((taskType) => (
                <option key={taskType} value={taskType}>
                  {taskLabels[taskType]}
                </option>
              ))}
            </SelectField>

            <SelectField
              id={`quality-${lineIndex}`}
              label="Quality requirement"
              value={line.qualityRequirement}
              onChange={(value) =>
                updateLine(lineIndex, {
                  qualityRequirement: value as WorkloadLine["qualityRequirement"],
                })
              }
              error={errorFor(lineIndex, "qualityRequirement")}
              inferred={inferred[lineIndex]?.qualityRequirement}
            >
              {(Object.keys(qualityLabels) as WorkloadLine["qualityRequirement"][]).map(
                (quality) => (
                  <option key={quality} value={quality}>
                    {qualityLabels[quality]}
                  </option>
                ),
              )}
            </SelectField>

            <NumberField
              id={`requests-${lineIndex}`}
              label="Requests per month"
              value={line.requestsMonth}
              onChange={(value) => updateLine(lineIndex, { requestsMonth: value })}
              min={1}
              max={100_000_000}
              step={1}
              error={errorFor(lineIndex, "requestsMonth")}
              inferred={inferred[lineIndex]?.requestsMonth}
            />

            <NumberField
              id={`input-tokens-${lineIndex}`}
              label="Average input tokens per request"
              value={line.avgInputTokens}
              onChange={(value) => updateLine(lineIndex, { avgInputTokens: value })}
              min={0}
              max={10_000_000}
              step={1}
              error={errorFor(lineIndex, "avgInputTokens")}
              inferred={inferred[lineIndex]?.avgInputTokens}
            />

            <NumberField
              id={`output-tokens-${lineIndex}`}
              label="Average output tokens per request"
              value={line.avgOutputTokens}
              onChange={(value) => updateLine(lineIndex, { avgOutputTokens: value })}
              min={0}
              max={100_000}
              step={1}
              error={errorFor(lineIndex, "avgOutputTokens")}
              inferred={inferred[lineIndex]?.avgOutputTokens}
            />

            <NumberField
              id={`prefix-${lineIndex}`}
              label="Repeated-prefix share (0-100%)"
              value={line.repeatedPrefixShare}
              onChange={(value) => updateLine(lineIndex, { repeatedPrefixShare: value })}
              min={0}
              max={100}
              step={1}
              error={errorFor(lineIndex, "repeatedPrefixShare")}
              inferred={inferred[lineIndex]?.repeatedPrefixShare}
            />

            <NumberField
              id={`batch-${lineIndex}`}
              label="Batch-eligible share (0-100%)"
              value={line.batchEligibleShare}
              onChange={(value) => updateLine(lineIndex, { batchEligibleShare: value })}
              min={0}
              max={100}
              step={1}
              error={errorFor(lineIndex, "batchEligibleShare")}
              inferred={inferred[lineIndex]?.batchEligibleShare}
            />
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Current list-price cost: {dollars(currentCostForLine(line))}/month
            </p>
            <button
              type="button"
              onClick={() => removeLine(lineIndex)}
              disabled={workload.lines.length === 1}
              className="rounded-md border border-gray-300 px-3 py-1 disabled:opacity-50"
            >
              Remove line
            </button>
          </div>
        </fieldset>
      ))}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="rounded-md bg-blue-700 px-5 py-3 font-semibold text-white">
          Calculate my savings
        </button>
        {Object.keys(errors).length > 0 ? (
          <p role="alert" className="text-sm text-red-700">
            Fix the highlighted fields, then calculate again.
          </p>
        ) : null}
      </div>

      {result ? (
        <section aria-live="polite" className="space-y-6 rounded-lg bg-gray-50 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Quick result</h2>
            <Link href="/results" className="rounded-md bg-gray-900 px-4 py-2 text-white">
              Open full results page
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm uppercase tracking-wide text-gray-600">Current monthly</p>
              <p className="text-2xl font-bold">{dollars(result.currentTotalMicros)}</p>
            </div>
            <div>
              <p className="text-sm uppercase tracking-wide text-gray-600">Optimized monthly</p>
              <p className="text-2xl font-bold">{dollars(result.optimizedTotalMicros)}</p>
            </div>
            <div>
              <p className="text-sm uppercase tracking-wide text-gray-600">Annual savings</p>
              <p className="text-2xl font-bold">{dollars(result.annualSavingsMicros)}</p>
            </div>
          </div>
          {result.noSavingsMessage ? (
            <p className="rounded-md bg-white p-3 text-sm">{result.noSavingsMessage}</p>
          ) : null}
          <ul className="space-y-3">
            {result.lines.map((lineResult, lineIndex) => (
              <li key={lineIndex} className="rounded-md bg-white p-4">
                <p className="font-semibold">
                  {lineResult.line.modelId} · {lineResult.line.taskType}
                </p>
                <p>{lineResult.reason}</p>
                <p className="text-sm text-gray-700">
                  Current {dollars(lineResult.currentCostMicros)}/month · optimized{" "}
                  {dollars(lineResult.optimizedCostMicros)}/month · saves{" "}
                  {dollars(
                    lineResult.currentCostMicros - lineResult.optimizedCostMicros,
                  )}
                  /month
                </p>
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
      ) : null}
    </form>
  );
}