
import { NextResponse } from "next/server";
import type {
  ApiResponse,
  EstimateResponse,
  WorkloadInput,
} from "@/types";

import { calculateProviderCosts } from "@/lib/cost-calculator";
import { recommendProvider } from "@/lib/recommendation-engine";

function isValidWorkload(value: unknown): value is WorkloadInput {
  if (!value || typeof value !== "object") return false;

  const workload = value as Record<string, unknown>;

  return (
    typeof workload.applicationName === "string" &&
    typeof workload.expectedUsers === "number" &&
    workload.expectedUsers >= 0 &&
    typeof workload.storageGb === "number" &&
    workload.storageGb >= 0 &&
    typeof workload.monthlyDataTransferOutGb === "number" &&
    workload.monthlyDataTransferOutGb >= 0 &&
    typeof workload.requiresOsLevelControl === "boolean" &&
    typeof workload.mustKeepDataOnCampus === "boolean" &&
    typeof workload.trafficTemplate === "string" &&
    Array.isArray(workload.hourlyTrafficRps) &&
    workload.hourlyTrafficRps.length === 24 &&
    workload.hourlyTrafficRps.every(
      (rps) => typeof rps === "number" && Number.isFinite(rps) && rps >= 0
    )
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!isValidWorkload(body?.workload)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Invalid workload data. Please check all required fields and 24 hourly traffic values.",
        },
        { status: 400 }
      );
    }

    const workload = body.workload;

    const estimates = await calculateProviderCosts(workload);

    const recommendation = recommendProvider(workload, estimates);

    const data: EstimateResponse = {
      estimates,
      recommendedProvider: recommendation.provider,
      recommendationReasons: recommendation.reasons,
      calculatedAt: new Date().toISOString(),
    };

    const response: ApiResponse<EstimateResponse> = {
      ok: true,
      data,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Estimate API error:", error);

    return NextResponse.json(
      {
        ok: false,
        error: "Unable to calculate workload estimate. Please try again.",
      },
      { status: 500 }
    );
  }
}
