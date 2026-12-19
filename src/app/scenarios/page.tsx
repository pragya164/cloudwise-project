
"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";

interface Scenario {
  id: string;
  label: string;
  recommendedProvider: string;
  createdAt: string;
}

const STORAGE_KEY = "cloudwise:saved-scenarios";

export default function SavedScenariosPage() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setScenarios(JSON.parse(saved));
      }
    } catch {
      console.error("Unable to load saved scenarios");
    }
  }, []);

  function deleteScenario(id: string) {
    const updated = scenarios.filter((item) => item.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setScenarios(updated);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Section 5"
        title="Saved Scenarios"
        description="View and manage your saved cloud workload scenarios."
      />

      {scenarios.length === 0 ? (
        <div className="rounded-xl border p-8 text-center">
          <h2 className="text-lg font-semibold">
            No saved scenarios yet
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Save a workload from Cost Comparison to see it here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {scenarios.map((scenario) => (
            <div
              key={scenario.id}
              className="flex items-center justify-between rounded-xl border p-5"
            >
              <div>
                <h2 className="font-semibold">{scenario.label}</h2>
                <p className="text-sm text-gray-500">
                  Recommended: {scenario.recommendedProvider}
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(scenario.createdAt).toLocaleString()}
                </p>
              </div>

              <button
                onClick={() => deleteScenario(scenario.id)}
                className="rounded-lg border px-4 py-2 text-sm hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
