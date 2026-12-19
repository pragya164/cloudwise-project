
"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { loadSubmittedWorkload } from "@/lib/workload-storage";

const CAPACITY_PER_INSTANCE = 100;
const HOURLY_COST = 4;
const TARGET_UTILIZATION = 0.7;
const SCALE_UP_DELAY = 1;

type SimulationData = {
  traffic: number[];
  required: number[];
  fixedInstances: number;
  autoInstances: number[];
  fixedCost: number;
  autoCost: number;
  wastePercent: number;
  savings: number;
  breachHours: number;
};

function calculateSimulation(traffic: number[]): SimulationData {
  const required = traffic.map((rps) =>
    Math.max(
      1,
      Math.ceil(rps / (CAPACITY_PER_INSTANCE * TARGET_UTILIZATION))
    )
  );

  const fixedInstances = Math.max(...required);

  const autoInstances = required.map((_, hour) => {
    if (hour === 0) return required[0];

    const previousInstances = required[hour - 1];

    // Scale up takes one hour; scale down can happen immediately.
    return Math.max(
      required[hour],
      Math.min(previousInstances, required[hour])
    );
  });

  const fixedCost = fixedInstances * HOURLY_COST * 24;

  const autoCost =
    autoInstances.reduce((total, count) => total + count, 0) *
    HOURLY_COST;

  const totalFixedCapacity = fixedInstances * 24;
  const usedCapacity = required.reduce((sum, count) => sum + count, 0);

  const wastePercent =
    totalFixedCapacity > 0
      ? ((totalFixedCapacity - usedCapacity) / totalFixedCapacity) * 100
      : 0;

  const savings = Math.max(0, fixedCost - autoCost);

  const breachHours = traffic.reduce((count, rps, hour) => {
    if (hour === 0) return count;

    const availableCapacity =
      autoInstances[hour - 1] * CAPACITY_PER_INSTANCE;

    return rps > availableCapacity ? count + 1 : count;
  }, 0);

  return {
    traffic,
    required,
    fixedInstances,
    autoInstances,
    fixedCost,
    autoCost,
    wastePercent,
    savings,
    breachHours,
  };
}

const formatINR = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function ElasticitySimulatorPage() {
  const [traffic, setTraffic] = useState<number[] | null>(null);
  const [simulation, setSimulation] = useState<SimulationData | null>(null);
  const [minInstances, setMinInstances] = useState(1);
  const [maxInstances, setMaxInstances] = useState(20);
  const [targetUtilization, setTargetUtilization] =
    useState(TARGET_UTILIZATION * 100);
  const [error, setError] = useState("");

  useEffect(() => {
    const workload = loadSubmittedWorkload();

    if (!workload) {
      setError("Please submit your workload first.");
      return;
    }

    setTraffic(workload.hourlyTrafficRps);
  }, []);

  function runSimulation() {
    if (!traffic || traffic.length !== 24) {
      setError("Valid 24-hour traffic data is required.");
      return;
    }

    if (
      minInstances < 1 ||
      maxInstances < minInstances ||
      targetUtilization < 1 ||
      targetUtilization > 100
    ) {
      setError("Please check your simulation settings.");
      return;
    }

    setError("");

    const utilization = targetUtilization / 100;

    const required = traffic.map((rps) =>
      Math.max(
        minInstances,
        Math.ceil(rps / (CAPACITY_PER_INSTANCE * utilization))
      )
    );

    const limitedRequired = required.map((count) =>
      Math.min(count, maxInstances)
    );

    const fixedInstances = Math.min(
      maxInstances,
      Math.max(...limitedRequired)
    );

    const autoInstances = limitedRequired.map((count, hour) => {
      if (hour === 0) return count;

      // New capacity becomes available in the next hour.
      return Math.max(
        minInstances,
        Math.min(count, limitedRequired[hour - 1])
      );
    });

    const fixedCost = fixedInstances * HOURLY_COST * 24;

    const autoCost =
      autoInstances.reduce((sum, count) => sum + count, 0) *
      HOURLY_COST;

    const totalFixedCapacity = fixedInstances * 24;
    const usedCapacity = limitedRequired.reduce(
      (sum, count) => sum + count,
      0
    );

    const wastePercent =
      totalFixedCapacity > 0
        ? Math.max(
            0,
            ((totalFixedCapacity - usedCapacity) / totalFixedCapacity) *
              100
          )
        : 0;

    const breachHours = traffic.reduce((count, rps, hour) => {
      if (hour === 0) return count;

      const availableCapacity =
        autoInstances[hour - 1] *
        CAPACITY_PER_INSTANCE;

      return rps > availableCapacity ? count + 1 : count;
    }, 0);

    setSimulation({
      traffic,
      required: limitedRequired,
      fixedInstances,
      autoInstances,
      fixedCost,
      autoCost,
      wastePercent,
      savings: Math.max(0, fixedCost - autoCost),
      breachHours,
    });
  }

  useEffect(() => {
    if (traffic) {
      runSimulation();
    }
    // Run initial simulation when workload is loaded.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [traffic]);

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Section 4"
        title="Elasticity Simulator"
        description="Compare fixed provisioning and reactive auto-scaling using your submitted 24-hour workload."
      />

      {error && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-5 text-amber-300">
          {error}
        </div>
      )}

      {!traffic && !error && (
        <div className="rounded-xl border border-slate-700 bg-[#0c162d] p-6 text-slate-300">
          Loading workload data...
        </div>
      )}

      {traffic && (
        <>
          <section className="rounded-2xl border border-slate-700 bg-[#0c162d] p-5">
            <h2 className="text-lg font-semibold text-white">
              Simulation Settings
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <label className="text-sm text-slate-300">
                Minimum Instances
                <input
                  type="number"
                  min="1"
                  value={minInstances}
                  onChange={(e) =>
                    setMinInstances(Number(e.target.value))
                  }
                  className="mt-2 w-full rounded-lg border border-slate-600 bg-slate-950 p-3 text-white"
                />
              </label>

              <label className="text-sm text-slate-300">
                Maximum Instances
                <input
                  type="number"
                  min={minInstances}
                  value={maxInstances}
                  onChange={(e) =>
                    setMaxInstances(Number(e.target.value))
                  }
                  className="mt-2 w-full rounded-lg border border-slate-600 bg-slate-950 p-3 text-white"
                />
              </label>

              <label className="text-sm text-slate-300">
                Target Utilization (%)
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={targetUtilization}
                  onChange={(e) =>
                    setTargetUtilization(Number(e.target.value))
                  }
                  className="mt-2 w-full rounded-lg border border-slate-600 bg-slate-950 p-3 text-white"
                />
              </label>
            </div>

            <p className="mt-4 text-xs text-slate-400">
              Each fictional ABES Cloud Small VM supports 100 requests/sec
              and costs ₹4/hour. Scale-up delay: {SCALE_UP_DELAY} hour.
            </p>

            <button
              onClick={runSimulation}
              className="mt-5 rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-500"
            >
              Run Simulation
            </button>
          </section>

          {simulation && (
            <>
              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Metric
                  title="Fixed Provisioning Cost"
                  value={formatINR(simulation.fixedCost)}
                />
                <Metric
                  title="Auto-scaling Cost"
                  value={formatINR(simulation.autoCost)}
                />
                <Metric
                  title="Potential Savings"
                  value={formatINR(simulation.savings)}
                />
                <Metric
                  title="Over-provisioning Waste"
                  value={`${simulation.wastePercent.toFixed(1)}%`}
                />
              </section>

              <section className="rounded-2xl border border-slate-700 bg-[#0c162d] p-5">
                <h2 className="text-lg font-semibold text-white">
                  24-Hour Scaling Visualization
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Required instances compared with fixed and auto-scaled
                  instances.
                </p>

                <div className="mt-6 space-y-4">
                  {simulation.traffic.map((rps, hour) => (
                    <div
                      key={hour}
                      className="grid grid-cols-[48px_1fr] gap-3"
                    >
                      <span className="pt-1 text-xs text-slate-400">
                        {String(hour).padStart(2, "0")}:00
                      </span>

                      <div>
                        <div className="mb-1 flex justify-between text-xs text-slate-400">
                          <span>{rps} requests/sec</span>
                          <span>
                            Required: {simulation.required[hour]} VM
                          </span>
                        </div>

                        <div className="flex h-3 overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="rounded-full bg-indigo-500"
                            style={{
                              width: `${(simulation.required[hour] / maxInstances) * 100}%`,
                            }}
                          />
                        </div>

                        <div className="mt-1 flex justify-between text-xs text-slate-500">
                          <span>
                            Auto: {simulation.autoInstances[hour]}
                          </span>
                          <span>
                            Fixed: {simulation.fixedInstances}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-300">
                  <span>
                    <span className="mr-2 inline-block h-2 w-2 rounded-full bg-indigo-500" />
                    Required capacity
                  </span>
                  <span>Auto = reactive scaling</span>
                  <span>Fixed = peak provisioning</span>
                </div>
              </section>

              <section className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-700 bg-[#0c162d] p-5">
                  <h3 className="font-semibold text-white">
                    Scaling Cost Comparison
                  </h3>
                  <p className="mt-3 text-sm text-slate-300">
                    Fixed provisioning: {formatINR(simulation.fixedCost)}
                  </p>
                  <p className="mt-2 text-sm text-slate-300">
                    Reactive auto-scaling: {formatINR(simulation.autoCost)}
                  </p>
                  <p className="mt-3 text-sm text-emerald-300">
                    Potential savings: {formatINR(simulation.savings)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-700 bg-[#0c162d] p-5">
                  <h3 className="font-semibold text-white">
                    SLA Impact
                  </h3>
                  <p className="mt-3 text-3xl font-bold text-amber-300">
                    {simulation.breachHours}
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Potential capacity breach hours due to one-hour
                    scale-up delay.
                  </p>
                </div>
              </section>

              <p className="text-xs text-slate-500">
                Estimates use the fictional ABES Cloud rate card. SLA
                breach hours indicate potential capacity shortfalls,
                not measured real-world downtime.
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}

function Metric({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-700 bg-[#0c162d] p-5">
      <p className="text-sm text-slate-400">{title}</p>
      <p className="mt-3 text-2xl font-bold text-white">{value}</p>
    </div>
  );
}
