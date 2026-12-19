import type { CloudProvider, WorkloadInput } from "./workload";
import type { ProviderCostEstimate } from "./cost";

/**
 * A workload scenario persisted in Neon PostgreSQL.
 */
export interface SavedScenario {
  id: string;
  label: string;
  workload: WorkloadInput;
  estimates: ProviderCostEstimate[];
  recommendedProvider: CloudProvider;
  createdAt: string;
}

/**
 * Side-by-side comparison entry used on the Scenario Comparison page.
 */
export interface ScenarioComparisonEntry {
  scenarioId: string;
  label: string;
  recommendedProvider: CloudProvider;
  lowestMonthlyCostUsd: number;
  workload: WorkloadInput;
}

/**
 * Transparent criteria weights used on the "How We Decide" page.
 */
export interface DecisionCriterion {
  key: string;
  title: string;
  description: string;
  /** Weight percentage (all active criteria should sum to 100 when implemented). */
  weightPercent: number;
}
