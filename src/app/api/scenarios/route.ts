
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

// Get all saved scenarios
export async function GET() {
  try {
    const sql = getDb();

    const rows = await sql`
      SELECT *
      FROM scenarios
      ORDER BY created_at DESC
    `;

    return NextResponse.json({ ok: true, data: rows });
  } catch (error) {
    console.error("GET scenarios error:", error);

    return NextResponse.json(
      { ok: false, error: "Unable to fetch scenarios." },
      { status: 500 }
    );
  }
}

// Save a new scenario
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { label, workload, estimates, recommendedProvider } = body;

    if (!label || !workload || !estimates || !recommendedProvider) {
      return NextResponse.json(
        { ok: false, error: "Missing required details." },
        { status: 400 }
      );
    }

    const sql = getDb();

    const rows = await sql`
      INSERT INTO scenarios
        (label, workload, estimates, recommended_provider)
      VALUES
        (
          ${label},
          ${JSON.stringify(workload)}::jsonb,
          ${JSON.stringify(estimates)}::jsonb,
          ${recommendedProvider}
        )
      RETURNING *
    `;

    return NextResponse.json(
      { ok: true, data: rows[0] },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST scenarios error:", error);

    return NextResponse.json(
      { ok: false, error: "Unable to save scenario." },
      { status: 500 }
    );
  }
}

// Delete a saved scenario
export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { ok: false, error: "Scenario ID is required." },
        { status: 400 }
      );
    }

    const sql = getDb();

    await sql`
      DELETE FROM scenarios
      WHERE id = ${id}
    `;

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE scenarios error:", error);

    return NextResponse.json(
      { ok: false, error: "Unable to delete scenario." },
      { status: 500 }
    );
  }
}
