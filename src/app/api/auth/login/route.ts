import { NextResponse } from "next/server";
import { createSession, verifySession, bolehLogin, recordFailedLogin, clearLoginAttempts, getSessionCookieName, getSessionTtlSec } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const ip = (req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "").split(",")[0].trim() || "0.0.0.0";
    if (!(await bolehLogin(ip))) {
      return NextResponse.json({ ok: false, error: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." }, { status: 429 });
    }

    const body = await req.json();
    const sandi = String(body.sandi ?? "").trim();
    const expected = process.env.ADMIN_PASSWORD || (process.env.NODE_ENV === "production" ? "" : "manggazine123");
    if (!expected) {
      return NextResponse.json({ ok: false, error: "Panel redaksi belum dikonfigurasi. Hubungi pengelola situs." }, { status: 500 });
    }

    if (sandi !== expected) {
      await recordFailedLogin(ip);
      return NextResponse.json({ ok: false, error: "Kata sandi salah." }, { status: 401 });
    }

    await clearLoginAttempts(ip);
    const token = await createSession();

    const cookieName = getSessionCookieName();
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    const cookie = `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${getSessionTtlSec()}${secure}`;

    return NextResponse.json({ ok: true }, { status: 200, headers: { "set-cookie": cookie } });
  } catch {
    return NextResponse.json({ ok: false, error: "Kesalahan server." }, { status: 500 });
  }
}