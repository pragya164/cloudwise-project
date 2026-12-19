import { workloadInputSchema } from "@/lib/validators";
import type { WorkloadInput } from "@/types";

/**
 * Browser storage key used to share the latest submitted WorkloadInput across
 * Cost Comparison, Elasticity Simulator, and future recommendation pages.
 */
export const WORKLOAD_STORAGE_KEY = "cloudwise:current-workload";

/**
 * Saves a validated WorkloadInput object in localStorage (client-side only).
 * Preserves all 24 hourly traffic values as a JSON number array.
 */
export function saveSubmittedWorkload(workload: WorkloadInput): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(WORKLOAD_STORAGE_KEY, JSON.stringify(workload));
  } catch {
    // Storage may be unavailable in restricted browser contexts; fail silently.
  }
}

/**
 * Loads and re-validates the most recently submitted WorkloadInput from
 * localStorage. Returns null when nothing is saved or data is invalid.
 */
export function loadSubmittedWorkload(): WorkloadInput | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(WORKLOAD_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsedJson: unknown = JSON.parse(raw);
    const result = workloadInputSchema.safeParse(parsedJson);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

/**
 * Removes any saved workload from browser storage (used when resetting).
 */
export function clearSubmittedWorkload(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(WORKLOAD_STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted contexts.
  }
}
