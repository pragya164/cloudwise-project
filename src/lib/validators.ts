import { z } from "zod";
import { TRAFFIC_HOURS_COUNT } from "@/lib/traffic-templates";
import type { WorkloadInput } from "@/types";

/**
 * Reusable Zod schema for validating WorkloadInput on both client and server.
 *
 * Rules:
 * - Application name is required (non-empty after trimming).
 * - Expected users must be a whole number greater than 0.
 * - Storage and monthly data transfer out must be 0 or greater.
 * - All 24 hourly traffic values (requests/second) must be non-negative numbers.
 */
export const workloadInputSchema = z.object({
  applicationName: z
    .string()
    .trim()
    .min(1, "Application or startup name is required."),
  expectedUsers: z
    .number({ message: "Expected number of users must be a valid number." })
    .finite("Expected number of users must be a finite number.")
    .int("Expected number of users must be a whole number.")
    .gt(0, "Expected number of users must be greater than zero."),
  storageGb: z
    .number({ message: "Storage required must be a valid number." })
    .finite("Storage required must be a finite number.")
    .min(0, "Storage required must be zero or greater."),
  monthlyDataTransferOutGb: z
    .number({ message: "Monthly data transfer out must be a valid number." })
    .finite("Monthly data transfer out must be a finite number.")
    .min(0, "Monthly data transfer out must be zero or greater."),
  requiresOsLevelControl: z.boolean({
    message: "Please select Yes or No for OS-level control.",
  }),
  mustKeepDataOnCampus: z.boolean({
    message: "Please select Yes or No for on-campus data requirement.",
  }),
  trafficTemplate: z.enum(["college-erp", "food-delivery", "custom"]),
  hourlyTrafficRps: z
    .array(
      z
        .number({ message: "Must be a valid number." })
        .finite("Must be a finite number.")
        .min(0, "Must be zero or greater.")
    )
    .length(
      TRAFFIC_HOURS_COUNT,
      `Please provide all ${TRAFFIC_HOURS_COUNT} hourly traffic values (00:00 to 23:00).`
    ),
});

/** Field-level error messages keyed by form section for clean inline display. */
export interface WorkloadFieldErrors {
  applicationName?: string;
  expectedUsers?: string;
  storageGb?: string;
  monthlyDataTransferOutGb?: string;
  requiresOsLevelControl?: string;
  mustKeepDataOnCampus?: string;
  hourlyTrafficSummary?: string;
  hourlyTrafficRps: Array<string | undefined>;
}

/** Result returned by validateWorkloadInput(). */
export type WorkloadValidationResult =
  | {
      success: true;
      data: WorkloadInput;
    }
  | {
      success: false;
      errors: WorkloadFieldErrors;
    };

/**
 * Helper to parse a text input into a number cleanly.
 * Empty or whitespace-only values return NaN so Zod emits a clear required error.
 */
export function parseNumericInput(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return Number.NaN;
  }
  return Number(trimmed);
}

/**
 * Validates a raw workload object against workloadInputSchema and maps any
 * Zod issues into beginner-friendly field and per-hour error messages.
 */
export function validateWorkloadInput(
  candidate: unknown
): WorkloadValidationResult {
  const parsed = workloadInputSchema.safeParse(candidate);

  if (parsed.success) {
    return {
      success: true,
      data: parsed.data,
    };
  }

  const errors: WorkloadFieldErrors = {
    hourlyTrafficRps: Array.from(
      { length: TRAFFIC_HOURS_COUNT },
      () => undefined
    ),
  };

  for (const issue of parsed.error.issues) {
    const [field, index] = issue.path;

    if (field === "hourlyTrafficRps") {
      if (typeof index === "number" && index >= 0 && index < TRAFFIC_HOURS_COUNT) {
        if (!errors.hourlyTrafficRps[index]) {
          errors.hourlyTrafficRps[index] = issue.message;
        }
      } else {
        errors.hourlyTrafficSummary = issue.message;
      }
      continue;
    }

    if (field === "applicationName" && !errors.applicationName) {
      errors.applicationName = issue.message;
    } else if (field === "expectedUsers" && !errors.expectedUsers) {
      errors.expectedUsers = issue.message;
    } else if (field === "storageGb" && !errors.storageGb) {
      errors.storageGb = issue.message;
    } else if (
      field === "monthlyDataTransferOutGb" &&
      !errors.monthlyDataTransferOutGb
    ) {
      errors.monthlyDataTransferOutGb = issue.message;
    } else if (
      field === "requiresOsLevelControl" &&
      !errors.requiresOsLevelControl
    ) {
      errors.requiresOsLevelControl = issue.message;
    } else if (
      field === "mustKeepDataOnCampus" &&
      !errors.mustKeepDataOnCampus
    ) {
      errors.mustKeepDataOnCampus = issue.message;
    }
  }

  if (
    !errors.hourlyTrafficSummary &&
    errors.hourlyTrafficRps.some((msg) => Boolean(msg))
  ) {
    errors.hourlyTrafficSummary =
      "Please fix the highlighted hourly traffic values. Each hour (00:00 to 23:00) must be a number zero or greater.";
  }

  return {
    success: false,
    errors,
  };
}
