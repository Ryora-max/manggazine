import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { parseIsi, renderIsi } from "@/lib/format";

export async function POST(req: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Sesi tidak aktif. Silakan masuk lagi." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const isiTeks = String(body.isiTeks ?? "").slice(0, 100000);
    const isi = parseIsi(isiTeks);
    const html = renderIsi(isi, { dropcap: false });
    return NextResponse.json({ ok: true, html });
  } catch {
    return NextResponse.json({ ok: false, error: "Gagal memproses pratinjau." }, { status: 400 });
  }
}