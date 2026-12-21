import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

export async function GET() {
  try {
    const rows = await sql`SELECT * FROM faculty ORDER BY id DESC`;
    return NextResponse.json(rows);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const b = await req.json();
    if (!b.name?.trim())
      return NextResponse.json({ error: "Name is required." }, { status: 400 });

    const rows = await sql`
      INSERT INTO faculty
        (name, designation, subject, mobile, email, experience, "joiningDate", "photoUrl")
      VALUES
        (${b.name}, ${b.designation ?? null}, ${b.subject ?? null},
         ${b.mobile ?? null}, ${b.email ?? null}, ${b.experience ?? null},
         ${b.joiningDate ?? null}, ${b.photoUrl ?? null})
      RETURNING *`;
    return NextResponse.json(rows[0], { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}