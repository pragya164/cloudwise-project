/**
 * Centralized CloudWise configuration — Problem 2 (25VA302).
 *
 * All official hackathon system parameters and ABES Cloud Fictional Rate Card
 * values live in this single file. Other modules (cost calculator, elasticity
 * simulator, recommendation engine, and UI components) MUST import from here
 * instead of hardcoding numbers.
 *
 * NOTE: This file stores constants and TypeScript types only.
 * Actual cost calculations and elasticity simulation logic belong in separate
 * modules (`src/lib/cost-calculator.ts` and `src/lib/elasticity-simulator.ts`).
 */

// ---------------------------------------------------------------------------
// TypeScript Types & Interfaces
// ---------------------------------------------------------------------------

/** Identifier for the three on-demand / reserved IaaS VM sizes. */
export type IaasVmSizeId = "small" | "medium" | "large";

/** Currency formatting details used across CloudWise displays. */
export interface CurrencyConfig {
  readonly code: "INR";
  readonly symbol: "₹";
  /** Indian locale so amounts format like ₹2,40,000. */
  readonly locale: "en-IN";
}

/** Global simulation and billing rules shared by all models. */
export interface SystemParametersConfig {
  /** Target average utilization per running instance, expressed as a percentage (0–100). */
  readonly targetUtilizationPercent: number;
  /** Minimum number of active instances kept running during every hour. */
  readonly minInstancesPerHour: number;
  /** Hours required for newly requested scale-up capacity to become active. */
  readonly scaleUpDelayHours: number;
  /** Standard simulation month length in days. */
  readonly monthDurationDays: number;
  /** Total billable hours in one standard month (30 days × 24 hours). */
  readonly billingHoursPerMonth: number;
}

/** Specification and on-demand hourly price for one IaaS VM tier. */
export interface IaasVmTier {
  readonly id: IaasVmSizeId;
  readonly name: string;
  readonly vcpu: number;
  readonly memoryGb: number;
  /** Maximum throughput in requests per second (RPS) at 100% capacity. */
  readonly capacityRps: number;
  /** On-demand price in INR (₹) per running hour. */
  readonly onDemandHourlyRateInr: number;
}

/** Discount and billing commitment rules for Reserved IaaS instances. */
export interface ReservedIaasConfig {
  /** Percentage discount relative to the matching on-demand IaaS VM rate. */
  readonly discountPercent: number;
  /** Fixed number of hours billed every month regardless of actual traffic. */
  readonly billedHoursPerMonth: number;
  /** Reserved VMs provide the exact same RPS capacity as on-demand VMs. */
  readonly sameCapacityAsOnDemand: true;
}

/** Pricing and scaling rules for Platform as a Service (PaaS). */
export interface PaasConfig {
  readonly name: string;
  /** Hourly price in INR (₹) per running app instance. */
  readonly hourlyRatePerInstanceInr: number;
  /** Maximum throughput per app instance in requests per second (RPS). */
  readonly capacityRpsPerInstance: number;
  /** Number of instances added or removed per scaling step. */
  readonly scalingStepInstances: number;
}

/** Pricing and capacity model for Software as a Service (SaaS). */
export interface SaasConfig {
  readonly name: string;
  /** Monthly subscription price in INR (₹) per user. */
  readonly monthlyRatePerUserInr: number;
  /** In this simulation, SaaS is treated as having unlimited capacity. */
  readonly unlimitedCapacity: true;
}

/** Hardware, amortization, and upkeep costs for an on-premise server. */
export interface OnPremiseConfig {
  readonly name: string;
  /** Matching IaaS VM tier whose capacity represents this server. */
  readonly equivalentVmSize: IaasVmSizeId;
  /** Throughput in requests per second (derived from the equivalent Large VM). */
  readonly capacityRps: number;
  /** One-time upfront hardware/setup purchase price in INR (₹). */
  readonly oneTimeCostInr: number;
  /** Number of months over which the one-time cost is amortized. */
  readonly amortizationMonths: number;
  /** Recurring monthly electricity, cooling, and maintenance cost in INR (₹). */
  readonly monthlyPowerAndUpkeepInr: number;
}

/** Metered storage and outbound network costs applied across deployments. */
export interface AdditionalCostsConfig {
  /** Storage cost in INR (₹) per GB per month. */
  readonly storagePerGbPerMonthInr: number;
  /** Outbound data transfer (egress) cost in INR (₹) per GB. */
  readonly dataTransferOutPerGbInr: number;
}

/** Complete bundled structure of the ABES Cloud Fictional Rate Card. */
export interface CloudWiseRateCard {
  readonly metadata: {
    readonly name: string;
    readonly isFictional: true;
    readonly description: string;
    readonly currency: CurrencyConfig;
  };
  readonly iaas: {
    readonly tiers: Readonly<Record<IaasVmSizeId, IaasVmTier>>;
    readonly reserved: ReservedIaasConfig;
  };
  readonly paas: PaasConfig;
  readonly saas: SaasConfig;
  readonly onPremise: OnPremiseConfig;
  readonly additionalCosts: AdditionalCostsConfig;
}

// ---------------------------------------------------------------------------
// Currency
// ---------------------------------------------------------------------------

/** Official display currency used for all prices in the rate card. */
export const CURRENCY = {
  code: "INR",
  symbol: "₹",
  locale: "en-IN",
} as const satisfies CurrencyConfig;

// ---------------------------------------------------------------------------
// Official System Parameters
// ---------------------------------------------------------------------------

/**
 * Global operational and billing parameters used by future cost and
 * elasticity calculations. Do not duplicate these values elsewhere.
 */
export const SYSTEM_PARAMETERS = {
  /** Instances should target 70% utilization (used to size headroom safely). */
  targetUtilizationPercent: 70,
  /** At least 1 instance must stay active in every hour of the simulation. */
  minInstancesPerHour: 1,
  /** Scale-up requests take 1 hour before new instances begin serving traffic. */
  scaleUpDelayHours: 1,
  /** A standard billing month is modeled as 30 days. */
  monthDurationDays: 30,
  /** 30 days × 24 hours/day = 720 billing hours per month. */
  billingHoursPerMonth: 720,
} as const satisfies SystemParametersConfig;

/**
 * Convenience decimal form of target utilization (0.70), derived from
 * SYSTEM_PARAMETERS so there is still only one source of truth.
 */
export const TARGET_UTILIZATION_RATIO =
  SYSTEM_PARAMETERS.targetUtilizationPercent / 100;

// ---------------------------------------------------------------------------
// ABES Cloud Fictional Rate Card
// ---------------------------------------------------------------------------

/**
 * On-demand IaaS VM tiers indexed by size id (`small`, `medium`, `large`).
 * Rates are in INR (₹) per hour and capacities are in requests/second (RPS).
 */
export const IAAS_VM_TIERS = {
  small: {
    id: "small",
    name: "IaaS VM Small",
    vcpu: 2,
    memoryGb: 4,
    capacityRps: 100,
    onDemandHourlyRateInr: 4,
  },
  medium: {
    id: "medium",
    name: "IaaS VM Medium",
    vcpu: 4,
    memoryGb: 8,
    capacityRps: 200,
    onDemandHourlyRateInr: 8,
  },
  large: {
    id: "large",
    name: "IaaS VM Large",
    vcpu: 8,
    memoryGb: 16,
    capacityRps: 400,
    onDemandHourlyRateInr: 16,
  },
} as const satisfies Readonly<Record<IaasVmSizeId, IaasVmTier>>;

/**
 * Ordered list view of the IaaS VM tiers (Small → Medium → Large),
 * helpful for rendering tables/dropdowns and iterating in calculators.
 */
export const IAAS_VM_TIER_LIST: readonly IaasVmTier[] = [
  IAAS_VM_TIERS.small,
  IAAS_VM_TIERS.medium,
  IAAS_VM_TIERS.large,
];

/**
 * Reserved IaaS pricing rules.
 *
 * Discounted hourly prices are intentionally NOT duplicated here; future
 * calculator code should derive them from `IAAS_VM_TIERS` and
 * `RESERVED_IAAS_CONFIG.discountPercent` (40% off on-demand).
 */
export const RESERVED_IAAS_CONFIG = {
  discountPercent: 40,
  /** Charged for all 720 hours/month (reused from SYSTEM_PARAMETERS). */
  billedHoursPerMonth: SYSTEM_PARAMETERS.billingHoursPerMonth,
  sameCapacityAsOnDemand: true,
} as const satisfies ReservedIaasConfig;

/** Platform as a Service (PaaS) instance pricing and scaling rules. */
export const PAAS_CONFIG = {
  name: "PaaS",
  hourlyRatePerInstanceInr: 6,
  capacityRpsPerInstance: 150,
  scalingStepInstances: 1,
} as const satisfies PaasConfig;

/** Software as a Service (SaaS) per-user subscription pricing. */
export const SAAS_CONFIG = {
  name: "SaaS",
  monthlyRatePerUserInr: 150,
  unlimitedCapacity: true,
} as const satisfies SaasConfig;

/**
 * On-premise server baseline matching one IaaS VM Large (400 RPS).
 * Upfront cost is ₹2,40,000 amortized over 36 months, plus ₹3,000/month upkeep.
 */
export const ON_PREMISE_CONFIG = {
  name: "On-Premise Server",
  equivalentVmSize: "large",
  /** Reused from IAAS_VM_TIERS.large so capacity is defined in one place only. */
  capacityRps: IAAS_VM_TIERS.large.capacityRps,
  oneTimeCostInr: 240_000,
  amortizationMonths: 36,
  monthlyPowerAndUpkeepInr: 3_000,
} as const satisfies OnPremiseConfig;

/** Additional metered storage and outbound bandwidth charges. */
export const ADDITIONAL_COSTS = {
  storagePerGbPerMonthInr: 2,
  dataTransferOutPerGbInr: 5,
} as const satisfies AdditionalCostsConfig;

/**
 * Bundled ABES Cloud Fictional Rate Card export for modules that want
 * all pricing and metadata from a single object reference.
 */
export const ABES_CLOUD_RATE_CARD = {
  metadata: {
    name: "ABES Cloud Fictional Rate Card",
    isFictional: true,
    description:
      "Official fictional pricing dataset used for Problem 2 – CloudWise (25VA302) academic simulations.",
    currency: CURRENCY,
  },
  iaas: {
    tiers: IAAS_VM_TIERS,
    reserved: RESERVED_IAAS_CONFIG,
  },
  paas: PAAS_CONFIG,
  saas: SAAS_CONFIG,
  onPremise: ON_PREMISE_CONFIG,
  additionalCosts: ADDITIONAL_COSTS,
} as const satisfies CloudWiseRateCard;
