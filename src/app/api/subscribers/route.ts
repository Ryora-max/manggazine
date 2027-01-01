import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import {
  createSubscriber,
  deleteSubscriber,
  getLoginAttempt,
  getSubscriberByEmail,
  listSubscribers,
  upsertLoginAttempt,
} from "@/lib/db/queries";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;

async function rateLimited(ip: string): Promise<boolean> {
  const key = `sub:${ip}`.slice(0, 64);
  const now = new Date();
  const rec = await getLoginAttempt(key);
  if (!rec || now > rec.resetAt) {
    await upsertLoginAttempt(key, 1, new Date(now.getTime() + WINDOW_MS));
    return false;
  }
  if (rec.n >= LIMIT) return true;
  await upsertLoginAttempt(key, rec.n + 1, rec.resetAt);
  return false;
}

export async function POST(req: Request) {
  try {
    const ip = (req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "").split(",")[0].trim() || "0.0.0.0";
    if (await rateLimited(ip)) {
      return NextResponse.json({ ok: false, error: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const email = String(body.email ?? "").trim().toLowerCase().slice(0, 254);
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ ok: false, error: "Masukkan alamat email yang valid." }, { status: 400 });
    }

    const existing = await getSubscriberByEmail(email);
    if (existing) {
      return NextResponse.json({ ok: true, already: true, message: "Email ini sudah terdaftar." });
    }

    const row = await createSubscriber(email, "website");
    return NextResponse.json({ ok: true, subscriber: { id: row.id, email: row.email } }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error && e.message.includes("duplicate") ? "Email ini sudah terdaftar." : "Gagal menyimpan langganan.";
    const status = msg.includes("sudah") ? 200 : 500;
    return NextResponse.json({ ok: status === 200, already: status === 200, error: status === 200 ? undefined : msg, message: status === 200 ? msg : undefined }, { status });
  }
}

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Sesi tidak aktif." }, { status: 401 });
  }
  try {
    const rows = await listSubscribers();
    return NextResponse.json({ ok: true, subscribers: rows });
  } catch {
    return NextResponse.json({ ok: false, error: "Gagal memuat pelanggan." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Sesi tidak aktif." }, { status: 401 });
  }
  try {
    const body = await req.json().catch(() => ({}));
    const id = Number(body.id);
    if (!Number.isInteger(id) || id < 1) {
      return NextResponse.json({ ok: false, error: "ID pelanggan tidak valid." }, { status: 400 });
    }
    await deleteSubscriber(id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Gagal menghapus pelanggan." }, { status: 500 });
  }
}
