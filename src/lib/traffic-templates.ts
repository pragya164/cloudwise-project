import type { TrafficTemplateId } from "@/types";

/** Total number of hourly slots required for a complete 24-hour traffic profile. */
export const TRAFFIC_HOURS_COUNT = 24;

/** Hour labels from "00:00" through "23:00" used in the form and summary views. */
export const HOUR_LABELS: readonly string[] = Array.from(
  { length: TRAFFIC_HOURS_COUNT },
  (_, hour) => `${String(hour).padStart(2, "0")}:00`
);

/** Definition of one selectable 24-hour traffic pattern template. */
export interface TrafficTemplateDefinition {
  readonly id: TrafficTemplateId;
  readonly name: string;
  readonly description: string;
  /** Exactly 24 hourly traffic values in requests per second (RPS). */
  readonly hourlyTrafficRps: readonly number[];
}

/**
 * Returns a fresh array of 24 zeros for initializing or clearing traffic inputs.
 * Returning a new array prevents accidental shared-state mutation.
 */
export function createEmptyTrafficPattern(): number[] {
  return Array.from({ length: TRAFFIC_HOURS_COUNT }, () => 0);
}

/**
 * Built-in illustrative 24-hour traffic templates (measured in requests/second).
 * Users can edit any individual hour after applying a template.
 */
export const TRAFFIC_TEMPLATES: readonly TrafficTemplateDefinition[] = [
  {
    id: "college-erp",
    name: "College ERP template",
    description:
      "Campus daytime peaks during morning lectures, afternoon labs, and evening portal checks.",
    // Hours:  00   01   02   03   04   05   06   07   08   09   10   11   12   13   14   15   16   17   18   19   20   21   22   23
    hourlyTrafficRps: [
      5, 4, 3, 3, 4, 8, 18, 45, 110, 180, 165, 140, 95, 120, 155, 130, 85, 55,
      65, 75, 50, 30, 18, 10,
    ],
  },
  {
    id: "food-delivery",
    name: "Food Delivery template",
    description:
      "Strong lunch and dinner order surges with steady evening demand and late-night tail traffic.",
    // Hours:  00   01   02   03   04   05   06   07   08   09   10   11   12   13   14   15   16   17   18   19   20   21   22   23
    hourlyTrafficRps: [
      35, 18, 10, 6, 5, 8, 18, 42, 70, 60, 85, 160, 260, 230, 140, 85, 110, 150,
      240, 340, 360, 280, 165, 80,
    ],
  },
  {
    id: "custom",
    name: "Custom traffic pattern",
    description:
      "Manually define your own requests-per-second value for every hour from 00:00 to 23:00.",
    hourlyTrafficRps: createEmptyTrafficPattern(),
  },
];

/**
 * Looks up a traffic template by its ID and returns a mutable copy of its
 * 24 hourly values so edits in the form never modify the template constant.
 */
export function getTemplateTrafficCopy(
  templateId: Exclude<TrafficTemplateId, "custom">
): number[] {
  const found = TRAFFIC_TEMPLATES.find((t) => t.id === templateId);
  if (!found) {
    return createEmptyTrafficPattern();
  }
  return [...found.hourlyTrafficRps];
}
