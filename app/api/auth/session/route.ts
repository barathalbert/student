import { NextResponse } from "next/server";

// Placeholder session endpoint so the dashboard stops getting 404s.
// Replace `user` with the real logged-in user once you tell me how your login works.
export async function GET() {
  return NextResponse.json({ user: null });
}