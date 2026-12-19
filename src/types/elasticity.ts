import type { CloudProvider } from "./workload";

/**
 * Strategy used when simulating cloud elasticity and auto-scaling.
 */
export type ScalingStrategy = "static" | "scheduled" | "reactive-auto-scale";

/**
 * Input configuration for the Elasticity Simulator.
 */
export interface ElasticitySimulationInput {
  provider: CloudProvider;
  strategy: ScalingStrategy;
  minInstances: number;
  maxInstances: number;
  targetCpuPercent: number;
  /** Duration of the simulated traffic window in hours. */
  windowHours: number;
}

/**
 * A single time-series point produced by the Elasticity Simulator.
 * Will later feed Recharts line/area visualizations.
 */
export interface ElasticityTimePoint {
  hourLabel: string;
  demandUnits: number;
  provisionedInstances: number;
  estimatedHourlyCostUsd: number;
}

/**
 * Summary output produced by the Elasticity Simulator.
 */
export interface ElasticitySimulationResult {
  strategy: ScalingStrategy;
  points: ElasticityTimePoint[];
  totalWindowCostUsd: number;
  peakInstances: number;
  idleCapacityPercent: number;
}
