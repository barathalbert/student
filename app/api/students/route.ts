import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    const students = await sql`SELECT * FROM "GreenEFX_students"`;
    return NextResponse.json(students);
  } catch (error: any) {
    console.error("STUDENTS API ERROR:", error);
    return NextResponse.json(
      { error: error?.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}