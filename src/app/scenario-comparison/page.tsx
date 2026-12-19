
"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";

interface Scenario {
  id: string;
  label: string;
  workload: Record<string, unknown>;
  estimates: {
    provider: string;
    monthlyTotalInr: number;
    recommendedService: string;
  }[];
  recommendedProvider: string;
  createdAt: string;
}

const STORAGE_KEY = "cloudwise:saved-scenarios";

const providerNames: Record<string, string> = {
  "on-demand-iaas": "On-Demand IaaS",
  "reserved-iaas": "Reserved IaaS",
  paas: "PaaS",
  saas: "SaaS",
  "on-premise": "On-Premise",
};

const formatINR = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function ScenarioComparisonPage() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );

      if (Array.isArray(saved)) {
        setScenarios(saved);
        setSelectedIds(saved.slice(0, 2).map((item) => item.id));
      }
    } catch {
      setScenarios([]);
    }
  }, []);

  const selectedScenarios = scenarios.filter((scenario) =>
    selectedIds.includes(scenario.id)
  );

  function toggleScenario(id: string) {
    setSelectedIds((current) => {
      if (current.includes(id)) {
        return current.filter((item) => item !== id);
      }

      if (current.length >= 2) {
        return current;
      }

      return [...current, id];
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Section 6"
        title="Scenario Comparison"
        description="Compare two saved workload scenarios side by side."
      />

      <section className="rounded-2xl border border-slate-700 bg-[#0c162d] p-5">
        <h2 className="text-lg font-semibold text-white">
          Select Scenarios
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Select up to two scenarios to compare.
        </p>

        {scenarios.length === 0 ? (
          <p className="mt-4 text-sm text-amber-300">
            No saved scenarios found. Save a scenario from Cost Comparison first.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {scenarios.map((scenario) => (
              <label
                key={scenario.id}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-700 p-3 text-slate-200"
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(scenario.id)}
                  disabled={
                    !selectedIds.includes(scenario.id) &&
                    selectedIds.length >= 2
                  }
                  onChange={() => toggleScenario(scenario.id)}
                  className="h-4 w-4 accent-indigo-500"
                />
                <span>
                  <span className="block font-medium">
                    {scenario.label}
                  </span>
                  <span className="text-xs text-slate-400">
                    {providerNames[scenario.recommendedProvider] ||
                      scenario.recommendedProvider}
                  </span>
                </span>
              </label>
            ))}
          </div>
        )}
      </section>

      {selectedScenarios.length > 0 && (
        <section className="overflow-x-auto rounded-2xl border border-slate-700 bg-[#0c162d] p-5">
          <h2 className="mb-4 text-lg font-semibold text-white">
            Comparison Results
          </h2>

          <table className="w-full min-w-[500px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400">
                <th className="p-3">Details</th>
                {selectedScenarios.map((scenario) => (
                  <th key={scenario.id} className="p-3">
                    {scenario.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="text-slate-200">
              <tr className="border-b border-slate-800">
                <td className="p-3 font-medium">Recommended Provider</td>
                {selectedScenarios.map((scenario) => (
                  <td key={scenario.id} className="p-3">
                    {providerNames[scenario.recommendedProvider] ||
                      scenario.recommendedProvider}
                  </td>
                ))}
              </tr>

              <tr className="border-b border-slate-800">
                <td className="p-3 font-medium">Monthly Cost</td>
                {selectedScenarios.map((scenario) => {
                  const recommended = scenario.estimates?.find(
                    (item) =>
                      item.provider === scenario.recommendedProvider
                  );

                  return (
                    <td key={scenario.id} className="p-3 font-semibold text-emerald-300">
                      {recommended
                        ? formatINR(recommended.monthlyTotalInr)
                        : "Not available"}
                    </td>
                  );
                })}
              </tr>

              <tr className="border-b border-slate-800">
                <td className="p-3 font-medium">Storage (GB)</td>
                {selectedScenarios.map((scenario) => (
                  <td key={scenario.id} className="p-3">
                    {String(
                      scenario.workload?.storageGb ?? "Not available"
                    )}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-3 font-medium">Saved On</td>
                {selectedScenarios.map((scenario) => (
                  <td key={scenario.id} className="p-3">
                    {new Date(scenario.createdAt).toLocaleString()}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>

          {selectedScenarios.length === 2 && (
            <div className="mt-5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4">
              <h3 className="font-semibold text-white">
                Monthly Cost Difference
              </h3>
              <p className="mt-2 text-sm text-slate-300">
                {formatINR(
                  Math.abs(
                    (selectedScenarios[0].estimates?.find(
                      (item) =>
                        item.provider ===
                        selectedScenarios[0].recommendedProvider
                    )?.monthlyTotalInr ?? 0) -
                      (selectedScenarios[1].estimates?.find(
                        (item) =>
                          item.provider ===
                          selectedScenarios[1].recommendedProvider
                      )?.monthlyTotalInr ?? 0)
                  )
                )}
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
