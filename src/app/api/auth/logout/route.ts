import { NextResponse } from "next/server";
import { getSessionCookieName } from "@/lib/auth";

export async function POST() {
  const cookieName = getSessionCookieName();
  return NextResponse.json(
    { ok: true },
    { status: 200, headers: { "set-cookie": `${cookieName}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0` } }
  );
}