
import type { ProviderCostEstimate, WorkloadInput } from "@/types";
import { ABES_CLOUD_CONFIG } from "./abes-cloud-config";

const config = ABES_CLOUD_CONFIG;

function getHourlyInstances(rps: number, capacity: number): number {
  const required = Math.ceil(
    Math.max(0, rps) / (capacity * config.utilization.target)
  );

  return Math.max(config.utilization.minimumInstances, required);
}

function getStorageCost(workload: WorkloadInput): number {
  return workload.storageGb * config.storage.ratePerGbMonth;
}

function getTransferCost(workload: WorkloadInput): number {
  return (
    workload.monthlyDataTransferOutGb * config.dataTransfer.ratePerGb
  );
}

function getTraffic(workload: WorkloadInput): number[] {
  return Array.from({ length: 24 }, (_, hour) =>
    Math.max(0, workload.hourlyTrafficRps[hour] ?? 0)
  );
}

function getBestIaasOption(rps: number) {
  const tiers = Object.values(config.compute.onDemandIaas);

  return tiers
    .map((tier) => {
      const instances = getHourlyInstances(rps, tier.capacityRps);

      return {
        name: tier.name,
        instances,
        hourlyCost: instances * tier.hourlyRate,
      };
    })
    .sort((a, b) => a.hourlyCost - b.hourlyCost)[0];
}

export async function calculateProviderCosts(
  workload: WorkloadInput
): Promise<ProviderCostEstimate[]> {
  const traffic = getTraffic(workload);
  const peakRps = Math.max(...traffic);

  const storageCost = getStorageCost(workload);
  const transferCost = getTransferCost(workload);

  const monthlyComputeCost = (hourlyCosts: number[]) =>
    hourlyCosts.reduce((sum, cost) => sum + cost, 0) *
    config.billing.daysPerMonth;

  // 1. On-demand IaaS: right-sized for each hour.
  const hourlyIaasOptions = traffic.map(getBestIaasOption);

  const onDemandCompute = monthlyComputeCost(
    hourlyIaasOptions.map((option) => option.hourlyCost)
  );

  const onDemandServices = [
    ...new Set(hourlyIaasOptions.map((option) => option.name)),
  ];

  // 2. Reserved IaaS: fixed peak capacity for all 720 hours.
  const reservedOptions = Object.values(config.compute.onDemandIaas).map(
    (tier) => {
      const instances = getHourlyInstances(peakRps, tier.capacityRps);

      return {
        name: tier.name,
        instances,
        monthlyCost:
          instances *
          tier.hourlyRate *
          config.billing.hoursPerMonth *
          (1 - config.compute.reservedIaas.discountPercent / 100),
      };
    }
  );

  const reservedBest = reservedOptions.sort(
    (a, b) => a.monthlyCost - b.monthlyCost
  )[0];

  // 3. PaaS: scales one instance at a time.
  const paasHourlyCosts = traffic.map(
    (rps) =>
      getHourlyInstances(rps, config.compute.paas.capacityRps) *
      config.compute.paas.hourlyRate
  );

  const paasCompute = monthlyComputeCost(paasHourlyCosts);

  // 4. SaaS: monthly subscription per expected user.
  const saasCompute =
    workload.expectedUsers * config.compute.saas.monthlyRatePerUser;

  // 5. On-premise: fixed servers sized for peak traffic.
  const onPremiseServers = getHourlyInstances(
    peakRps,
    config.compute.onPremise.serverName === "VM Large"
      ? config.compute.onDemandIaas.large.capacityRps
      : config.compute.onDemandIaas.large.capacityRps
  );

  const onPremiseCompute =
    onPremiseServers *
    (config.compute.onPremise.oneTimeCost /
      config.compute.onPremise.amortizationMonths +
      config.compute.onPremise.monthlyPowerAndUpkeep);

  const commonBreakdown = [
    {
      category: "Storage",
      monthlyCostInr: storageCost,
      note: `${workload.storageGb} GB × ₹${config.storage.ratePerGbMonth}/GB-month`,
    },
    {
      category: "Data Transfer",
      monthlyCostInr: transferCost,
      note: `${workload.monthlyDataTransferOutGb} GB × ₹${config.dataTransfer.ratePerGb}/GB`,
    },
  ];

  const createEstimate = (
    provider: ProviderCostEstimate["provider"],
    recommendedService: string,
    computeCost: number,
    computeNote: string
  ): ProviderCostEstimate => {
    const breakdown = [
      {
        category: "Compute",
        monthlyCostInr: computeCost,
        note: computeNote,
      },
      ...commonBreakdown,
    ];

    return {
      provider,
      recommendedService,
      region: "ABES Cloud (fictional rate card)",
      currency: "INR",
      monthlyTotalInr: breakdown.reduce(
        (sum, item) => sum + item.monthlyCostInr,
        0
      ),
      breakdown,
    };
  };

  return [
    createEstimate(
      "on-demand-iaas",
      `On-demand IaaS (${onDemandServices.join(", ")} VM)`,
      onDemandCompute,
      "Hourly right-sized compute, calculated for 30 days."
    ),

    createEstimate(
      "reserved-iaas",
      `Reserved IaaS (${reservedBest.instances} × ${reservedBest.name} VM)`,
      reservedBest.monthlyCost,
      "Peak capacity reserved for 720 hours with 40% discount."
    ),

    createEstimate(
      "paas",
      "PaaS App Instances",
      paasCompute,
      "Hourly scaling with a minimum of one instance."
    ),

    createEstimate(
      "saas",
      "SaaS Subscription",
      saasCompute,
      `₹${config.compute.saas.monthlyRatePerUser} per user per month.`
    ),

    createEstimate(
      "on-premise",
      `On-premise (${onPremiseServers} × VM Large)`,
      onPremiseCompute,
      "Server cost amortized over 36 months plus monthly upkeep."
    ),
  ];
}
