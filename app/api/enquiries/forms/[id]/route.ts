// import { NextResponse } from "next/server";
// import { pool } from "@/lib/db"; // same import your PUT uses

// export async function DELETE(
//   _req: Request,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   const { id } = await params;
//   try {
//     await pool.query("DELETE FROM student_enquiries WHERE id = $1", [Number(id)]);
//     return NextResponse.json({ ok: true });
//   } catch (e) {
//     console.error(e);
//     return NextResponse.json(
//       { error: "Could not delete the enquiry." },
//       { status: 500 },
//     );
//   }
// }
// app/api/enquiries/forms/[id]/route.ts
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

type Context = { params: Promise<{ id: string }> };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const date = (v: unknown) => (typeof v === "string" && DATE_RE.test(v) ? v : null);
const list = (v: unknown) =>
  Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean) : [];
const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

export async function PUT(req: Request, { params }: Context) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return fail("Invalid enquiry id.", 400);

  const b = await req.json().catch(() => null);
  const studentName = str(b?.studentName);
  const mobile = str(b?.mobile);
  if (!studentName || !mobile || mobile.replace(/\D/g, "").length < 10) {
    return fail("Student name and a valid mobile number are required.", 400);
  }
  if (b.consent !== true) return fail("Student consent is required.", 400);

  const age = b.age === null || b.age === undefined || b.age === "" ? null : Number(b.age);
  if (age !== null && (!Number.isInteger(age) || age < 0 || age > 120)) {
    return fail("Age must be a whole number.", 400);
  }

  const data: Record<string, unknown> = {
    student_name: studentName,
    date_of_birth: date(b.dateOfBirth),
    age,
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
  if (date(b.enquiryDate)) data.enquiry_date = b.enquiryDate;

  const cols = Object.keys(data);
  try {
    const { rows } = await pool.query(
      `UPDATE student_enquiries
       SET ${cols.map((c, i) => `${c} = $${i + 1}`).join(", ")}
       WHERE id = $${cols.length + 1}
       RETURNING id, enquiry_no AS "enquiryNo"`,
      [...cols.map((c) => data[c]), id],
    );
    if (!rows.length) return fail("Enquiry not found.", 404);
    return NextResponse.json(rows[0]);
  } catch (e) {
    console.error(e);
    return fail("Could not update the enquiry.", 500);
  }
}

export async function DELETE(_req: Request, { params }: Context) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return fail("Invalid enquiry id.", 400);

  try {
    const { rowCount } = await pool.query(
      "DELETE FROM student_enquiries WHERE id = $1",
      [id],
    );
    if (!rowCount) return fail("Enquiry not found.", 404);
    return NextResponse.json({ id });
  } catch (e) {
    console.error(e);
    return fail("Could not delete the enquiry.", 500);
  }
}