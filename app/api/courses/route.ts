// Save as: app/api/courses/route.ts
// NOTE: change the import below to match how your /api/students route
// talks to the database (this assumes a node-postgres style `pool`).
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  try {
    const { rows } = await pool.query(`
      SELECT c.id, c.name, c.category, c.duration, c.fee,
             c.fee_note AS "feeNote",
             COALESCE(
               json_agg(
                 json_build_object(
                   'label',  p.label,
                   'title',  p.title,
                   'topics', p.topics
                 ) ORDER BY p.position
               ) FILTER (WHERE p.id IS NOT NULL),
               '[]'
             ) AS parts
      FROM courses c
      LEFT JOIN course_parts p ON p.course_id = c.id
      GROUP BY c.id
      ORDER BY c.id
    `);
    return NextResponse.json(rows);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to load courses" }, { status: 500 });
  }
}

export async function POST(req: Request) {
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
      { status: 400 }
    );
  }
  if (fee !== null && (!Number.isFinite(fee) || fee < 0)) {
    return NextResponse.json({ error: "Fee must be a number." }, { status: 400 });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `INSERT INTO courses (name, category, duration, fee, fee_note)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [name, category, duration, fee, feeNote]
    );
    const courseId = rows[0].id;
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
        ]
      );
    }
    await client.query("COMMIT");
    return NextResponse.json({ id: courseId }, { status: 201 });
  } catch (e: unknown) {
    await client.query("ROLLBACK");
    if ((e as { code?: string })?.code === "23505") {
      return NextResponse.json(
        { error: "A course with this name already exists." },
        { status: 409 }
      );
    }
    console.error(e);
    return NextResponse.json({ error: "Could not save the course." }, { status: 500 });
  } finally {
    client.release();
  }
}