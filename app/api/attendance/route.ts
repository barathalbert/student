// Save as: app/api/attendance/route.ts
// NOTE: change the import to match your other API routes (node-postgres `pool` assumed).
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

const STATUSES = ["Present", "Absent", "Late", "Leave"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// GET /api/attendance?month=2026-12
export async function GET(req: Request) {
  const month = new URL(req.url).searchParams.get("month") ?? "";
  if (!/^\d{4}-\d{2}$/.test(month)) {
    return NextResponse.json({ error: "month must be YYYY-MM" }, { status: 400 });
  }
  try {
    const { rows } = await pool.query(
      `SELECT id,
              student_id AS "studentId",
              to_char(attend_date, 'YYYY-MM-DD') AS date,
              status, note
       FROM attendance
       WHERE attend_date >= $1::date
         AND attend_date <  ($1::date + interval '1 month')
       ORDER BY attend_date, id`,
      [`${month}-01`]
    );
    return NextResponse.json(rows);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to load attendance" }, { status: 500 });
  }
}

// POST { date, records: [{ studentId, status, note }] }  (creates or updates)
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const date = String(body?.date ?? "");
  const records: { studentId: number; status: string; note?: string | null }[] =
    Array.isArray(body?.records) ? body.records : [];

  if (!DATE_RE.test(date) || records.length === 0) {
    return NextResponse.json({ error: "A date and records are required." }, { status: 400 });
  }
  if (records.some((r) => !Number.isInteger(r.studentId) || !STATUSES.includes(r.status))) {
    return NextResponse.json({ error: "Invalid student or status." }, { status: 400 });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const r of records) {
      await client.query(
        `INSERT INTO attendance (student_id, attend_date, status, note)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (student_id, attend_date)
         DO UPDATE SET status = EXCLUDED.status, note = EXCLUDED.note, updated_at = now()`,
        [r.studentId, date, r.status, r.note ? String(r.note) : null]
      );
    }
    await client.query("COMMIT");
    return NextResponse.json({ saved: records.length }, { status: 201 });
  } catch (e) {
    await client.query("ROLLBACK");
    console.error(e);
    return NextResponse.json({ error: "Could not save attendance." }, { status: 500 });
  } finally {
    client.release();
  }
}