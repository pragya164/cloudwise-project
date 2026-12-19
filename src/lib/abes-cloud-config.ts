
export const ABES_CLOUD_CONFIG = {
  billing: {
    daysPerMonth: 30,
    hoursPerDay: 24,
    hoursPerMonth: 720,
  },

  utilization: {
    target: 0.70,
    minimumInstances: 1,
    scaleUpDelayHours: 1,
  },

  compute: {
    onDemandIaas: {
      small: { name: "Small", hourlyRate: 4, capacityRps: 100 },
      medium: { name: "Medium", hourlyRate: 8, capacityRps: 200 },
      large: { name: "Large", hourlyRate: 16, capacityRps: 400 },
    },

    reservedIaas: {
      discountPercent: 40,
    },

    paas: {
      name: "PaaS App Instance",
      hourlyRate: 6,
      capacityRps: 150,
    },

    saas: {
      name: "SaaS Subscription",
      monthlyRatePerUser: 150,
      capacity: "Unlimited",
    },

    onPremise: {
      serverName: "VM Large",
      oneTimeCost: 240000,
      amortizationMonths: 36,
      monthlyPowerAndUpkeep: 3000,
    },
  },

  storage: {
    ratePerGbMonth: 2,
  },

  dataTransfer: {
    ratePerGb: 5,
  },

  currency: "INR",
} as const;
