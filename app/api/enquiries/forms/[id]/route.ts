import { NextResponse } from "next/server";
import { pool } from "@/lib/db"; // same import your PUT uses

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    await pool.query("DELETE FROM student_enquiries WHERE id = $1", [Number(id)]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Could not delete the enquiry." },
      { status: 500 },
    );
  }
}