/**
 * Standard JSON envelope returned by CloudWise API routes.
 */
export type ApiResponse<T> =
  | {
      ok: true;
      data: T;
    }
  | {
      ok: false;
      error: string;
      status?: string;
    };

/**
 * Response shape returned by GET /health.
 */
export interface HealthCheckResponse {
  status: "ok";
  service: "cloudwise";
  /** Indicates whether DATABASE_URL is configured without exposing its value. */
  databaseConfigured: boolean;
  timestamp: string;
}
