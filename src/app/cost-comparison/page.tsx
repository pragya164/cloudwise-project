
"use client";

import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { ChartCard } from "@/components/charts/ChartCard";
import { loadSubmittedWorkload } from "@/lib/workload-storage";
import type { EstimateResponse } from "@/types";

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

export default function CostComparisonPage() {
  const [result, setResult] = useState<EstimateResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  const calculateCosts = useCallback(async () => {
    setLoading(true);
    setError("");
    setSaveMessage("");

    try {
      const workload = loadSubmittedWorkload();

      if (!workload) {
        setResult(null);
        setError(
          "No submitted workload found. Please submit your workload first."
        );
        return;
      }

      const response = await fetch("/api/estimate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ workload }),
      });

      const payload = await response.json();

      if (!response.ok || !payload.ok) {
        throw new Error(
          payload.error || "Unable to calculate costs. Please try again."
        );
      }

      setResult(payload.data as EstimateResponse);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void calculateCosts();
  }, [calculateCosts]);

  function saveScenario() {
    if (!result) return;

    try {
      const workload = loadSubmittedWorkload();

      if (!workload) {
        setSaveMessage("Please submit your workload first.");
        return;
      }

      const existing = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );

      const scenario = {
        id: crypto.randomUUID(),
        label: `Scenario ${new Date().toLocaleString()}`,
        workload,
        estimates: result.estimates,
        recommendedProvider: result.recommendedProvider,
        createdAt: new Date().toISOString(),
      };

      const updated = [
        scenario,
        ...(Array.isArray(existing) ? existing : []),
      ];

      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setSaveMessage("Scenario saved successfully!");
    } catch {
      setSaveMessage("Unable to save scenario. Please try again.");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Section 3"
        title="Cost Comparison"
        description="Compare monthly cloud costs using the fictional ABES Cloud rate card."
      />

      {loading && (
        <div className="rounded-xl border border-slate-700 bg-[#0c162d] p-8 text-center">
          <p className="text-slate-300">
            Calculating your cloud cost estimates...
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-6">
          <p className="font-medium text-amber-300">{error}</p>
          <button
            onClick={calculateCosts}
            className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && result && (
        <>
          <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5">
            <p className="text-sm text-emerald-300">
              Recommended Cloud Model
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white">
              {providerNames[result.recommendedProvider] ||
                result.recommendedProvider}
            </h2>

            <div className="mt-4 space-y-2">
              {result.recommendationReasons.map((reason, index) => (
                <p key={index} className="text-sm text-slate-300">
                  • {reason}
                </p>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-white">
                Monthly Cost Estimates
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Estimated cost for a 30-day month.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {result.estimates.map((estimate) => {
                const isRecommended =
                  estimate.provider === result.recommendedProvider;

                return (
                  <div
                    key={estimate.provider}
                    className={`rounded-2xl border p-5 ${
                      isRecommended
                        ? "border-emerald-500/50 bg-emerald-500/10"
                        : "border-slate-700 bg-[#0c162d]"
                    }`}
                  >
                    {isRecommended && (
                      <span className="text-xs font-semibold text-emerald-300">
                        RECOMMENDED
                      </span>
                    )}

                    <h3 className="mt-2 text-lg font-semibold text-white">
                      {providerNames[estimate.provider] ||
                        estimate.provider}
                    </h3>

                    <p className="mt-3 text-2xl font-bold text-white">
                      {formatINR(estimate.monthlyTotalInr)}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Per month
                    </p>

                    <p className="mt-3 text-sm text-slate-300">
                      {estimate.recommendedService}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <ChartCard
            title="Monthly Cost Breakdown"
            description="Detailed compute, storage and data transfer costs for each cloud model."
          >
            <div className="space-y-5">
              {result.estimates.map((estimate) => (
                <div
                  key={estimate.provider}
                  className="rounded-xl border border-slate-700 p-4"
                >
                  <h3 className="mb-3 font-semibold text-white">
                    {providerNames[estimate.provider] ||
                      estimate.provider}
                  </h3>

                  <div className="space-y-3">
                    {estimate.breakdown.map((item, index) => (
                      <div
                        key={`${item.category}-${index}`}
                        className="flex flex-wrap items-start justify-between gap-2 text-sm"
                      >
                        <div>
                          <p className="text-slate-300">
                            {item.category}
                          </p>
                          {item.note && (
                            <p className="mt-1 text-xs text-slate-500">
                              {item.note}
                            </p>
                          )}
                        </div>

                        <p className="font-medium text-white">
                          {formatINR(item.monthlyCostInr)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex justify-between border-t border-slate-700 pt-3 font-semibold">
                    <span className="text-slate-300">Total</span>
                    <span className="text-white">
                      {formatINR(estimate.monthlyTotalInr)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </ChartCard>

          <p className="text-xs text-slate-500">
            Calculated using the fictional ABES Cloud rate card. These are
            estimates, not real-world cloud provider prices.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={saveScenario}
              className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-500"
            >
              Save Scenario
            </button>

            <button
              onClick={calculateCosts}
              className="rounded-lg border border-slate-600 px-5 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
            >
              Recalculate Costs
            </button>
          </div>

          {saveMessage && (
            <p className="text-sm text-emerald-300" role="status">
              {saveMessage}
            </p>
          )}
        </>
      )}
    </div>
  );
}
