import { neon } from "@neondatabase/serverless";

/**
 * Returns a Neon PostgreSQL SQL query client using the DATABASE_URL environment variable.
 *
 * Security note:
 * - Never hardcode connection strings or passwords in source code.
 * - Configure DATABASE_URL in .env.local (local dev) and Vercel Project Settings (production).
 */
export function getDb() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL is not configured. Copy .env.example to .env.local and add your Neon PostgreSQL connection string."
    );
  }

  return neon(databaseUrl);
}
