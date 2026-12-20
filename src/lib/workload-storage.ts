import {
  presets,
  workloadSchema,
  type Workload,
} from "@/lib/schemas/workload";

const STORAGE_KEY = "spendtrim:workload:v1";

export function loadWorkload(): Workload {
  if (typeof window === "undefined") return presets["support bot"];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return presets["support bot"];
    const parsed = workloadSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : presets["support bot"];
  } catch {
    return presets["support bot"];
  }
}

export function saveWorkload(workload: Workload): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workload));
  } catch {
    // Storage can be unavailable in private mode or full; the form still works in memory.
  }
}