import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const courseId = Number(id);

  const body = await req.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const duration = String(body?.duration ?? "").trim();
  const category = String(body?.category ?? "Diploma").trim() || "Diploma";
  const fee =
    body?.fee === null || body?.fee === undefined || body?.fee === ""
      ? null
      : Number(body.fee);
  const feeNote = body?.feeNote ? String(body.feeNote).trim() : null;
  const parts: { label: string; title: string | null; topics: string[] }[] =
    Array.isArray(body?.parts) ? body.parts : [];

  if (!name || !duration) {
    return NextResponse.json(
      { error: "Course name and duration are required." },
      { status: 400 },
    );
  }
  if (fee !== null && (!Number.isFinite(fee) || fee < 0)) {
    return NextResponse.json({ error: "Fee must be a number." }, { status: 400 });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const result = await client.query(
      `UPDATE courses
          SET name = $1, category = $2, duration = $3, fee = $4, fee_note = $5
        WHERE id = $6`,
      [name, category, duration, fee, feeNote, courseId],
    );
    if (result.rowCount === 0) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    // replace the syllabus parts with the ones sent from the form
    await client.query("DELETE FROM course_parts WHERE course_id = $1", [
      courseId,
    ]);
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      await client.query(
        `INSERT INTO course_parts (course_id, position, label, title, topics)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          courseId,
          i + 1,
          String(p.label ?? `Part ${i + 1}`),
          p.title ? String(p.title) : null,
          Array.isArray(p.topics) ? p.topics.map(String) : [],
        ],
      );
    }

    await client.query("COMMIT");
    return NextResponse.json({ id: courseId });
  } catch (e: unknown) {
    await client.query("ROLLBACK");
    if ((e as { code?: string })?.code === "23505") {
      return NextResponse.json(
        { error: "A course with this name already exists." },
        { status: 409 },
      );
    }
    console.error(e);
    return NextResponse.json(
      { error: "Could not update the course." },
      { status: 500 },
    );
  } finally {
    client.release();
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const courseId = Number(id);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM course_parts WHERE course_id = $1", [
      courseId,
    ]);
    await client.query("DELETE FROM courses WHERE id = $1", [courseId]);
    await client.query("COMMIT");
    return NextResponse.json({ ok: true });
  } catch (e) {
    await client.query("ROLLBACK");
    console.error(e);
    return NextResponse.json(
      { error: (e as Error).message || "Could not delete the course." },
      { status: 500 },
    );
  } finally {
    client.release();
  }
}