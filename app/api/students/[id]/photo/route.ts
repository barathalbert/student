import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const sql = neon(process.env.DATABASE_URL!);

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB, same as your frontend

// POST: Upload a photo for one student
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const studentId = Number(id);

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return NextResponse.json({ error: "Invalid student ID" }, { status: 400 });
    }

    const formData = await request.formData();
    const file = formData.get("photo"); // same name as your frontend

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No photo received" }, { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG or WEBP images are allowed" },
        { status: 400 }
      );
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "Image must be smaller than 2 MB" },
        { status: 413 }
      );
    }

    const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    const photoUrl = `data:${file.type};base64,${base64}`;

    const result = await sql`
      UPDATE "GreenEFX_students"
      SET "photoUrl" = ${photoUrl}
      WHERE "id" = ${studentId}
      RETURNING "id", "photoUrl"
    `;

    if (result.length === 0) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    return NextResponse.json({ photoUrl: result[0].photoUrl });
  } catch (error) {
    console.error("STUDENT PHOTO UPLOAD ERROR:", error);
    return NextResponse.json(
      { error: "Failed to upload the photo" },
      { status: 500 }
    );
  }
}