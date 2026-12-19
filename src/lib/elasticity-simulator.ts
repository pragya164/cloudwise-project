import type {
  ElasticitySimulationInput,
  ElasticitySimulationResult,
  WorkloadInput,
} from "@/types";

/**
 * Placeholder for the Elasticity & Auto-Scaling Simulator logic.
 *
 * IMPORTANT: Simulation curves and scaling cost math will be implemented
 * in the Elasticity Simulator stage. No fake simulation points are returned here.
 */
export function runElasticitySimulation(
  _workload: WorkloadInput,
  _config: ElasticitySimulationInput
): ElasticitySimulationResult {
  void _workload;
  void _config;
  throw new Error(
    "Elasticity simulator is not implemented yet. This stub will be replaced in the Elasticity Simulator stage."
  );
}
