import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";

export async function GET() {
  const masuk = await isAuthenticated();
  return NextResponse.json({ ok: true, masuk }, { status: 200 });
}