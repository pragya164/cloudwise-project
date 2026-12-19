/**
 * Early placeholder provider type kept only so existing stub files continue
 * to compile until the Cost Comparison stage updates them to ABES Cloud models.
 */
export type CloudProvider =
  | "on-demand-iaas"
  | "reserved-iaas"
  | "paas"
  | "saas"
  | "on-premise";

/**
 * Available 24-hour traffic pattern options on the Workload Input form.
 */
export type TrafficTemplateId = "college-erp" | "food-delivery" | "custom";

/**
 * Structured workload data submitted from /workload.
 * Reused by future recommendation, cost calculation, and elasticity modules.
 */
export interface WorkloadInput {
  /** Application or startup name (required). */
  applicationName: string;
  /** Expected number of active users (must be greater than 0). */
  expectedUsers: number;
  /** Persistent storage required in gigabytes (must be 0 or greater). */
  storageGb: number;
  /** Monthly outbound data transfer in gigabytes (must be 0 or greater). */
  monthlyDataTransferOutGb: number;
  /** Whether the application requires OS-level control (Yes / No). */
  requiresOsLevelControl: boolean;
  /** Whether data must remain on campus (Yes / No). */
  mustKeepDataOnCampus: boolean;
  /** Selected traffic pattern template (or "custom"). */
  trafficTemplate: TrafficTemplateId;
  /**
   * Exactly 24 hourly traffic values representing incoming requests per second (RPS),
   * indexed from 0 (00:00) through 23 (23:00). All values must be >= 0.
   */
  hourlyTrafficRps: number[];
}
