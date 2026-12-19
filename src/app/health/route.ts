import { NextResponse } from "next/server";
import type { HealthCheckResponse } from "@/types";

/**
 * GET /health
 *
 * Lightweight readiness endpoint for local testing and Vercel deployments.
 * Accessing `new Date()` keeps this handler dynamic under Next.js 16 Cache Components.
 * Reports only whether DATABASE_URL is configured (never exposes secret values).
 */
export async function GET() {
  const body: HealthCheckResponse = {
    status: "ok",
    service: "cloudwise",
    databaseConfigured: Boolean(process.env.DATABASE_URL),
    timestamp: new Date().toISOString(),
  };

  return NextResponse.json(body, { status: 200 });
}
