import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const sql = neon(process.env.DATABASE_URL!);

// PUT: update only the fields that are sent
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const studentId = Number(id);
    if (!Number.isInteger(studentId)) {
      return NextResponse.json({ error: "Invalid student id" }, { status: 400 });
    }

    const body = await request.json();
    let updated = 0;

    if ("facultyId" in body) {
      const facultyId =
        body.facultyId === null || body.facultyId === ""
          ? null
          : Number(body.facultyId);
      if (facultyId !== null && !Number.isInteger(facultyId)) {
        return NextResponse.json({ error: "Invalid faculty id" }, { status: 400 });
      }
      await sql`
        UPDATE "GreenEFX_students"
        SET "facultyId" = ${facultyId}
        WHERE "id" = ${studentId}
      `;
      updated++;
    }

    if ("systemNo" in body) {
      const systemNo = body.systemNo === null ? null : Number(body.systemNo);
      await sql`
        UPDATE "GreenEFX_students"
        SET "systemNo" = ${systemNo}
        WHERE "id" = ${studentId}
      `;
      updated++;
    }

    if ("batchTiming" in body) {
      const batchTiming = String(body.batchTiming ?? "").trim();
      if (!batchTiming) {
        return NextResponse.json(
          { error: "Batch timing cannot be empty" },
          { status: 400 }
        );
      }
      await sql`
        UPDATE "GreenEFX_students"
        SET "batchTiming" = ${batchTiming}
        WHERE "id" = ${studentId}
      `;
      updated++;
    }

    if ("syllabusStatus" in body) {
      const syllabusStatus = String(body.syllabusStatus ?? "").trim() || null;
      await sql`
        UPDATE "GreenEFX_students"
        SET "syllabusStatus" = ${syllabusStatus}
        WHERE "id" = ${studentId}
      `;
      updated++;
    }

    if (!updated) {
      return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
    }

    const rows = await sql`
      SELECT * FROM "GreenEFX_students" WHERE "id" = ${studentId}
    `;
    if (rows.length === 0) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    return NextResponse.json(rows[0]);
  } catch (error: any) {
    console.error("STUDENT PUT ERROR:", error);
    return NextResponse.json(
      { error: error?.message ?? "Failed to update student" },
      { status: 500 }
    );
  }
}