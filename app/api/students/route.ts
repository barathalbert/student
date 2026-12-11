
import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const sql = neon(process.env.DATABASE_URL!);

// GET: Fetch all students
export async function GET() {
  try {
    const students = await sql`
      SELECT *
      FROM "GreenEFX_students"
      ORDER BY "id" ASC
    `;

    return NextResponse.json(students);
  } catch (error: any) {
    console.error("STUDENTS GET ERROR:", error);

    return NextResponse.json(
      { error: error?.message ?? "Failed to fetch students" },
      { status: 500 }
    );
  }
}

// PATCH: Update student photo URL
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();

    const { id, photoUrl } = body;

    if (!id || typeof photoUrl !== "string" || !photoUrl.trim()) {
      return NextResponse.json(
        { error: "Student ID and photo URL are required" },
        { status: 400 }
      );
    }

    const result = await sql`
      UPDATE "GreenEFX_students"
      SET "photoUrl" = ${photoUrl.trim()}
      WHERE "id" = ${id}
      RETURNING *
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { error: "Student not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Student photo updated successfully",
      student: result[0],
    });
  } catch (error: any) {
    console.error("STUDENTS PATCH ERROR:", error);

    return NextResponse.json(
      { error: error?.message ?? "Failed to update student photo" },
      { status: 500 }
    );
  }
}
