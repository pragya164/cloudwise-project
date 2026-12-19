
import type {
  CloudProvider,
  DecisionCriterion,
  ProviderCostEstimate,
  WorkloadInput,
} from "@/types";

export function getDecisionCriteria(): DecisionCriterion[] {
  return [
    {
      key: "data-residency",
      title: "Data Residency",
      description:
        "If data must remain on campus, recommend On-premise deployment.",
      weightPercent: 40,
    },
    {
      key: "os-control",
      title: "OS-level Control",
      description:
        "If operating system control is required, restrict choices to IaaS or On-premise.",
      weightPercent: 30,
    },
    {
      key: "monthly-cost",
      title: "Monthly Cost",
      description:
        "Among eligible service models, prefer the lowest estimated monthly cost.",
      weightPercent: 20,
    },
    {
      key: "simplicity",
      title: "Simplicity",
      description:
        "When there are no special infrastructure restrictions, all five models are eligible.",
      weightPercent: 10,
    },
  ];
}

export function recommendProvider(
  workload: WorkloadInput,
  estimates: ProviderCostEstimate[]
): { provider: CloudProvider; reasons: string[] } {
  if (estimates.length === 0) {
    throw new Error("No cost estimates available for recommendation.");
  }

  // Rule 1: Campus data requirement is a strict constraint.
  if (workload.mustKeepDataOnCampus) {
    const onPremise = estimates.find(
      (estimate) => estimate.provider === "on-premise"
    );

    if (!onPremise) {
      throw new Error("On-premise estimate is required for campus data.");
    }

    return {
      provider: onPremise.provider,
      reasons: [
        "Data must remain on campus, so On-premise deployment is selected.",
        "This option keeps workload data within the campus infrastructure.",
      ],
    };
  }

  // Rule 2: OS-level control restricts eligible options.
  let eligibleEstimates = estimates;

  if (workload.requiresOsLevelControl) {
    eligibleEstimates = estimates.filter((estimate) =>
      ["on-demand-iaas", "reserved-iaas", "on-premise"].includes(
        estimate.provider
      )
    );

    if (eligibleEstimates.length === 0) {
      throw new Error(
        "No eligible IaaS or On-premise estimate supports OS-level control."
      );
    }
  }

  // Rule 3: Choose the lowest-cost eligible option.
  const recommended = eligibleEstimates.reduce((lowest, current) =>
    current.monthlyTotalInr < lowest.monthlyTotalInr ? current : lowest
  );

  const reasons = [
    `Selected ${recommended.recommendedService} because it has the lowest estimated monthly cost among eligible options.`,
    `Estimated monthly cost: ₹${recommended.monthlyTotalInr.toFixed(2)}.`,
  ];

  if (workload.requiresOsLevelControl) {
    reasons.push(
      "OS-level control is required, so PaaS and SaaS were excluded."
    );
  } else {
    reasons.push(
      "No OS-level control restriction was specified, so all five service models were considered."
    );
  }

  return {
    provider: recommended.provider,
    reasons,
  };
}
