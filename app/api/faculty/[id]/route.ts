import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const b = await req.json();
    if (!b.name?.trim())
      return NextResponse.json({ error: "Name is required." }, { status: 400 });

    const rows = await sql`
      UPDATE faculty SET
        name = ${b.name},
        designation = ${b.designation ?? null},
        subject = ${b.subject ?? null},
        mobile = ${b.mobile ?? null},
        email = ${b.email ?? null},
        experience = ${b.experience ?? null},
        "joiningDate" = ${b.joiningDate ?? null},
        "photoUrl" = ${b.photoUrl ?? null}
      WHERE id = ${Number(id)}
      RETURNING *`;
    if (!rows.length)
      return NextResponse.json({ error: "Faculty not found." }, { status: 404 });
    return NextResponse.json(rows[0]);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const facultyId = Number(id);
    if (!Number.isInteger(facultyId))
      return NextResponse.json({ error: "Invalid id." }, { status: 400 });

    const rows = await sql`DELETE FROM faculty WHERE id = ${facultyId} RETURNING id`;
    if (!rows.length)
      return NextResponse.json({ error: "Faculty not found." }, { status: 404 });

    return NextResponse.json({ ok: true });
  } catch (e) {
    const err = e as {
      message?: string;
      code?: string;
      detail?: string;
      constraint?: string;
      table?: string;
    };
    console.error("DELETE faculty failed:", err);
    return NextResponse.json(
      {
        error: `${err.message ?? "Unknown error"}${err.detail ? " | " + err.detail : ""}`,
        code: err.code,
        constraint: err.constraint,
        table: err.table,
      },
      { status: 500 },
    );
  }
}