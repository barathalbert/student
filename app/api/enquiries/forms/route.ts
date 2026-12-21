// Save as: app/api/enquiries/forms/route.ts
// NOTE: change the import to match your other API routes (node-postgres `pool` assumed).
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const FOLLOW_UP_STAFF = ["Dinesh", "Hema", "Logu"];
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const date = (v: unknown) => (typeof v === "string" && DATE_RE.test(v) ? v : null);
const list = (v: unknown) =>
  Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean) : [];

export async function GET() {
  try {
    const { rows } = await pool.query(`
      SELECT id,
             enquiry_no                               AS "enquiryNo",
             to_char(enquiry_date, 'YYYY-MM-DD')      AS "enquiryDate",
             student_name                             AS "studentName",
             to_char(date_of_birth, 'YYYY-MM-DD')     AS "dateOfBirth",
             age, mobile, whatsapp, email,
             guardian_name                            AS "guardianName",
             guardian_mobile                          AS "guardianMobile",
             address, city,
             pin_code                                 AS "pinCode",
             qualification, institution,
             current_year                             AS "currentYear",
             courses,
             knowledge_level                          AS "knowledgeLevel",
             software_known                           AS "softwareKnown",
             has_computer                             AS "hasComputer",
             training_mode                            AS "trainingMode",
             preferred_batch                          AS "preferredBatch",
             preferred_days                           AS "preferredDays",
             course_duration                          AS "courseDuration",
             to_char(expected_joining, 'YYYY-MM-DD')  AS "expectedJoining",
             purposes, sources,
             referred_by                              AS "referredBy",
             additional_requirements                  AS "additionalRequirements",
             consent,
             follow_up_by                             AS "followUpBy",
             created_at                               AS "createdAt"
      FROM student_enquiries
      ORDER BY enquiry_date DESC, id DESC
    `);
    return NextResponse.json(rows);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to load enquiries" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const studentName = str(b?.studentName);
  const mobile = str(b?.mobile);

  if (!studentName || !mobile || mobile.replace(/\D/g, "").length < 10) {
    return NextResponse.json(
      { error: "Student name and a valid mobile number are required." },
      { status: 400 }
    );
  }
  if (b?.consent !== true) {
    return NextResponse.json({ error: "Student consent is required." }, { status: 400 });
  }
  const ageNum = b?.age === null || b?.age === undefined || b?.age === "" ? null : Number(b.age);
  if (ageNum !== null && (!Number.isInteger(ageNum) || ageNum < 0 || ageNum > 120)) {
    return NextResponse.json({ error: "Age must be a whole number." }, { status: 400 });
  }

  // column -> value (column names are fixed here, never taken from the request)
  const data: Record<string, unknown> = {
    enquiry_date: date(b.enquiryDate) ?? new Date().toISOString().slice(0, 10),
    student_name: studentName,
    date_of_birth: date(b.dateOfBirth),
    age: ageNum,
    mobile,
    whatsapp: str(b.whatsapp),
    email: str(b.email),
    guardian_name: str(b.guardianName),
    guardian_mobile: str(b.guardianMobile),
    address: str(b.address),
    city: str(b.city),
    pin_code: str(b.pinCode),
    qualification: str(b.qualification),
    institution: str(b.institution),
    current_year: str(b.currentYear),
    courses: list(b.courses),
    knowledge_level: str(b.knowledgeLevel),
    software_known: str(b.softwareKnown),
    has_computer: typeof b.hasComputer === "boolean" ? b.hasComputer : null,
    training_mode: str(b.trainingMode),
    preferred_batch: str(b.preferredBatch),
    preferred_days: str(b.preferredDays),
    course_duration: str(b.courseDuration),
    expected_joining: date(b.expectedJoining),
    purposes: list(b.purposes),
    sources: list(b.sources),
    referred_by: str(b.referredBy),
    additional_requirements: str(b.additionalRequirements),
    consent: true,
  };

  const cols = Object.keys(data);
  try {
    const { rows } = await pool.query(
      `INSERT INTO student_enquiries (${cols.join(", ")})
       VALUES (${cols.map((_, i) => `$${i + 1}`).join(", ")})
       RETURNING id, enquiry_no AS "enquiryNo"`,
      cols.map((c) => data[c])
    );
    return NextResponse.json(rows[0], { status: 201 });
  } catch (e) {
    console.error(e);
    const detail = e instanceof Error ? e.message : "unknown error";
    return NextResponse.json(
      { error: `Could not save the enquiry: ${detail}` },
      { status: 500 }
    );
  }
}

// Save the follow-up person for one enquiry
export async function PATCH(req: Request) {
  const b = await req.json().catch(() => null);
  const id = Number(b?.id);
  const followUpBy = b?.followUpBy;

  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid enquiry id." }, { status: 400 });
  }
  if (followUpBy !== null && !FOLLOW_UP_STAFF.includes(followUpBy)) {
    return NextResponse.json({ error: "Invalid follow-up name." }, { status: 400 });
  }

  try {
    const { rowCount } = await pool.query(
      "UPDATE student_enquiries SET follow_up_by = $1 WHERE id = $2",
      [followUpBy, id]
    );
    if (!rowCount) {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }
    return NextResponse.json({ id, followUpBy });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not update the follow-up." }, { status: 500 });
  }
}