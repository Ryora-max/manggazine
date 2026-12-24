import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { put, del } from "@vercel/blob";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

export async function POST(req: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Belum masuk." }, { status: 401 });
  }

  try {
    const body = await req.formData();
    const file = body.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ ok: false, error: "Tidak ada berkas yang dikirim." }, { status: 400 });
    }

    if (!ALLOWED.includes(file.type)) {
      return NextResponse.json({ ok: false, error: "Format gambar tidak didukung (JPG, PNG, WebP, GIF)." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const size = arrayBuffer.byteLength;
    if (size > MAX_SIZE) {
      return NextResponse.json({ ok: false, error: "Ukuran gambar melebihi 5 MB." }, { status: 413 });
    }

    const nama = `${Date.now()}-${file.name.replace(/[^a-z0-9.]/gi, "_").toLowerCase()}`;
    const { url } = await put(`uploads/${nama}`, arrayBuffer, {
      access: "public",
      contentType: file.type,
    });

    return NextResponse.json({ ok: true, url, nama });
  } catch {
    return NextResponse.json({ ok: false, error: "Gagal mengunggah gambar." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Belum masuk." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const url = String(body.url ?? "").trim();
    if (!url) return NextResponse.json({ ok: false, error: "URL dibutuhkan." }, { status: 400 });

    await del(url);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Gagal menghapus gambar." }, { status: 500 });
  }
}
