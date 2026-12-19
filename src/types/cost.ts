
import type { CloudProvider, WorkloadInput } from "./workload";

/**
 * Individual cost component inside a provider estimate.
 */
export interface CostBreakdownItem {
  /** Category label such as Compute, Storage, or Data Transfer. */
  category: string;
  /** Monthly estimated cost in INR. */
  monthlyCostInr: number;
  /** Short note describing the pricing basis. */
  note?: string;
}

/**
 * Complete monthly cost estimate.
 */
export interface ProviderCostEstimate {
  provider: CloudProvider;
  /** Display name of the matched instance or service tier. */
  recommendedService: string;
  region: string;
  currency: "INR";
  monthlyTotalInr: number;
  breakdown: CostBreakdownItem[];
}

export interface EstimateRequest {
  workload: WorkloadInput;
}

export interface EstimateResponse {
  estimates: ProviderCostEstimate[];
  recommendedProvider: CloudProvider;
  recommendationReasons: string[];
  calculatedAt: string;
}
