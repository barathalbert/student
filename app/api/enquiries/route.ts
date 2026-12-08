import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sql = neon(process.env.DATABASE_URL!);

    const rows = await sql`SELECT * FROM students ORDER BY 1 DESC`;

    return NextResponse.json(rows);
  } catch (error: any) {
    console.error("ENQUIRIES API ERROR:", error);
    return NextResponse.json(
      { error: error?.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}