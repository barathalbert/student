// Save as: app/api/new-admissions/route.ts   (or src/app/api/new-admissions/route.ts if you use src/)
// The file name must be exactly "route.ts".
// GET = list, POST = add, PUT = edit (the admission id is sent in the request body).
// NOTE: change the import to match your other API routes (node-postgres `pool` assumed).
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

// pg needs the Node.js runtime, and this data must never be cached
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const STATUSES = ["Active", "Completed", "Dropped"];
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const date = (v: unknown) => (typeof v === "string" && DATE_RE.test(v) ? v : null);
const money = (v: unknown) => {
  const n = v === null || v === undefined || v === "" ? 0 : Number(v);
  return Number.isInteger(n) && n >= 0 ? n : null;
};

// Checks the form data (same rules for add and edit).
// Returns either { error } or { data } where data is column -> value.
// Column names are fixed here, never taken from the request.
function parseAdmission(
  b: Record<string, unknown>
): { error: string } | { data: Record<string, unknown> } {
  const studentName = str(b.studentName);
  const mobile = str(b.mobile);
  const courseName = str(b.courseName);
  const totalFee = money(b.totalFee);
  const discount = money(b.discount);
  const feePaid = money(b.feePaid);
  const status = String(b.status ?? "Active");

  if (!studentName || !mobile || mobile.replace(/\D/g, "").length < 10 || !courseName) {
    return { error: "Student name, a valid mobile number and a course are required." };
  }
  if (totalFee === null || discount === null || feePaid === null) {
    return { error: "Fees must be whole numbers of 0 or more." };
  }
  if (feePaid > totalFee - discount) {
    return { error: "The amount paid is more than the fee after discount." };
  }
  if (!STATUSES.includes(status)) {
    return { error: "Invalid status." };
  }
  const enquiryId =
    Number.isInteger(Number(b.enquiryId)) && Number(b.enquiryId) > 0
      ? Number(b.enquiryId)
      : null;

  return {
    data: {
      admission_date: date(b.admissionDate) ?? new Date().toISOString().slice(0, 10),
      enquiry_id: enquiryId,
      student_name: studentName,
      date_of_birth: date(b.dateOfBirth),
      mobile,
      email: str(b.email),
      guardian_name: str(b.guardianName),
      guardian_mobile: str(b.guardianMobile),
      address: str(b.address),
      course_name: courseName,
      batch_timing: str(b.batchTiming),
      joining_date: date(b.joiningDate),
      total_fee: totalFee,
      discount,
      fee_paid: feePaid,
      payment_mode: str(b.paymentMode),
      status,
      notes: str(b.notes),
    },
  };
}

export async function GET() {
  try {
    // ::int casts make sure the money columns come back as numbers, not strings
    const { rows } = await pool.query(`
      SELECT id,
             admission_no                              AS "admissionNo",
             to_char(admission_date, 'YYYY-MM-DD')     AS "admissionDate",
             enquiry_id                                AS "enquiryId",
             student_name                              AS "studentName",
             to_char(date_of_birth, 'YYYY-MM-DD')      AS "dateOfBirth",
             mobile, email,
             guardian_name                             AS "guardianName",
             guardian_mobile                           AS "guardianMobile",
             address,
             course_name                               AS "courseName",
             batch_timing                              AS "batchTiming",
             to_char(joining_date, 'YYYY-MM-DD')       AS "joiningDate",
             total_fee::int                            AS "totalFee",
             discount::int                             AS discount,
             fee_paid::int                             AS "feePaid",
             (total_fee - discount - fee_paid)::int    AS balance,
             payment_mode                              AS "paymentMode",
             status, notes,
             created_at                                AS "createdAt"
      FROM admissions
      ORDER BY admission_date DESC, id DESC
    `);
    return NextResponse.json(rows);
  } catch (e) {
    console.error(e);
    const detail = e instanceof Error ? e.message : "unknown error";
    return NextResponse.json(
      { error: `Failed to load admissions: ${detail}` },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object") {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = parseAdmission(b);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const data = parsed.data;

  const cols = Object.keys(data);
  try {
    const { rows } = await pool.query(
      `INSERT INTO admissions (${cols.join(", ")})
       VALUES (${cols.map((_, i) => `$${i + 1}`).join(", ")})
       RETURNING id, admission_no AS "admissionNo"`,
      cols.map((c) => data[c])
    );
    return NextResponse.json(rows[0], { status: 201 });
  } catch (e) {
    console.error(e);
    const detail = e instanceof Error ? e.message : "unknown error";
    return NextResponse.json(
      { error: `Could not save the admission: ${detail}` },
      { status: 500 }
    );
  }
}

// Edit one admission. The body must include "id". admission_no is never changed.
export async function PUT(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object") {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const id = Number((b as Record<string, unknown>).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid admission id." }, { status: 400 });
  }

  const parsed = parseAdmission(b);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const data = parsed.data;

  const cols = Object.keys(data);
  try {
    const { rows } = await pool.query(
      `UPDATE admissions
       SET ${cols.map((c, i) => `${c} = $${i + 1}`).join(", ")}
       WHERE id = $${cols.length + 1}
       RETURNING id, admission_no AS "admissionNo"`,
      [...cols.map((c) => data[c]), id]
    );
    if (!rows.length) {
      return NextResponse.json({ error: "Admission not found." }, { status: 404 });
    }
    return NextResponse.json(rows[0]);
  } catch (e) {
    console.error(e);
    const detail = e instanceof Error ? e.message : "unknown error";
    return NextResponse.json(
      { error: `Could not update the admission: ${detail}` },
      { status: 500 }
    );
  }
}