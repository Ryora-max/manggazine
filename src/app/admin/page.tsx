"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

interface SubscriberItem {
  id: number;
  email: string;
  source: string;
  createdAt: string;
}

interface PostItem {
  slug: string;
  judul: string;
  ringkasan: string;
  kategori: string;
  penulis: string;
  peran: string;
  tanggal: string;
  baca: number;
  gambar: string | null;
  gambarAlt: string;
  coverWord: string;
  unggulan: string | null;
  tags: string[];
  isiTeks: string;
}

const KATEGORI_LIST = [
  { id: "berita", label: "Berita" },
  { id: "kota", label: "Kota" },
  { id: "budaya", label: "Budaya" },
  { id: "musik", label: "Musik" },
  { id: "literasi", label: "Literasi" },
  { id: "ekonomi", label: "Ekonomi" },
  { id: "pesisir", label: "Pesisir" },
  { id: "opini", label: "Opini" },
];

export default function AdminPage() {
  const [masuk, setMasuk] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((d) => { setMasuk(d.masuk); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="wrap" style={{ padding: "4rem", textAlign: "center" }}>Memuat…</div>;

  return (
    <>
      <Header aktif="panel" />
      {masuk ? <AdminPanel onLogout={() => setMasuk(false)} /> : <LoginForm onLogin={() => setMasuk(true)} />}
      <Footer />
    </>
  );
}

function LoginForm({ onLogin }: { onLogin: () => void }) {
  const [sandi, setSandi] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sandi }),
      });
      const data = await res.json();
      if (data.ok) onLogin();
      else setError(data.error || "Kata sandi salah.");
    } catch {
      setError("Gagal menghubungkan ke server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="cari-head">
        <div className="wrap wrap-narrow">
          <p className="kicker mono">Panel Redaksi — Manggazine</p>
          <h1 className="rub-title display">Ruang kerja redaksi</h1>
          <p className="rub-desc admin-lead">Terbitkan berita, unggah gambar, dan sunting arsip.</p>
        </div>
      </section>
      <section className="section admin-sec" id="admin-login" aria-labelledby="admin-login-title">
        <div className="wrap wrap-narrow">
          <form className="form-card admin-login-card" id="form-login" onSubmit={handleSubmit} noValidate>
            <h2 id="admin-login-title" className="sec-title display admin-login-title">Masuk ke panel redaksi</h2>
            <div className="field">
              <label className="field-label" htmlFor="admin-sandi">Kata sandi redaksi</label>
              <input className="input" id="admin-sandi" name="sandi" type="password" autoComplete="current-password" required minLength={4} value={sandi} onChange={(e) => setSandi(e.target.value)} disabled={submitting} />
              <p className="field-error" id="admin-login-err" role="alert">{error}</p>
            </div>
            <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? "Memproses…" : "Masuk"}</button>
            <p className="form-note mono">Hanya untuk pengurus redaksi. Sesi berakhir otomatis setelah 12 jam.</p>
          </form>
        </div>
      </section>
    </>
  );
}

function AdminPanel({ onLogout }: { onLogout: () => void }) {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberItem[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [subsLoading, setSubsLoading] = useState(true);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [previewHtml, setPreviewHtml] = useState("");
  const [gambar, setGambar] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const formRef = useRef<HTMLFormElement>(null);
  const isiRef = useRef<HTMLTextAreaElement>(null);
  const previewTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadPosts = useCallback(async () => {
    try {
      const res = await fetch("/api/posts");
      const data = await res.json();
      if (data.ok) setPosts(data.posts);
    } catch {} finally {
      setListLoading(false);
    }
  }, []);

  const loadSubscribers = useCallback(async () => {
    try {
      const res = await fetch("/api/subscribers");
      const data = await res.json();
      if (data.ok) setSubscribers(data.subscribers);
    } catch {} finally {
      setSubsLoading(false);
    }
  }, []);

  useEffect(() => { loadPosts(); loadSubscribers(); }, [loadPosts, loadSubscribers]);

  const resetForm = () => {
    setEditingSlug(null);
    setGambar(null);
    setPreviewHtml("");
    setError("");
    formRef.current?.reset();
  };

  const loadIntoForm = (p: PostItem) => {
    setEditingSlug(p.slug);
    setGambar(p.gambar);
    setError("");
    const f = formRef.current;
    if (!f) return;
    (f.elements.namedItem("judul") as HTMLInputElement).value = p.judul;
    (f.elements.namedItem("slug") as HTMLInputElement).value = p.slug;
    (f.elements.namedItem("kategori") as HTMLSelectElement).value = p.kategori;
    (f.elements.namedItem("ringkasan") as HTMLTextAreaElement).value = p.ringkasan;
    (f.elements.namedItem("penulis") as HTMLInputElement).value = p.penulis;
    (f.elements.namedItem("peran") as HTMLInputElement).value = p.peran;
    (f.elements.namedItem("tanggal") as HTMLInputElement).value = p.tanggal;
    (f.elements.namedItem("baca") as HTMLInputElement).value = String(p.baca);
    (f.elements.namedItem("unggulan") as HTMLSelectElement).value = p.unggulan || "";
    (f.elements.namedItem("tags") as HTMLInputElement).value = p.tags.join(", ");
    (f.elements.namedItem("gambarAlt") as HTMLInputElement).value = p.gambarAlt;
    (f.elements.namedItem("coverWord") as HTMLInputElement).value = p.coverWord;
    (f.elements.namedItem("isi") as HTMLTextAreaElement).value = p.isiTeks;
    requestPreview(p.isiTeks);
  };

  const requestPreview = (teks: string) => {
    if (previewTimer.current) clearTimeout(previewTimer.current);
    previewTimer.current = setTimeout(async () => {
      if (!teks.trim()) { setPreviewHtml(""); return; }
      try {
        const res = await fetch("/api/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isiTeks: teks }),
        });
        const data = await res.json();
        if (data.ok) setPreviewHtml(data.html);
      } catch {}
    }, 300);
  };

  const insertBlock = (jenis: string) => {
    const ta = isiRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const val = ta.value;
    const templates: Record<string, string> = {
      h2: "## Subjudul\n",
      q: "> Kutipan\n> — Sumber\n",
      ul: "- Poin daftar\n",
      ol: "1. Poin bernomor\n",
    };
    const ins = (val.slice(0, start) ? "\n\n" : "") + templates[jenis];
    const next = val.slice(0, start) + ins + val.slice(end);
    ta.value = next;
    ta.focus();
    ta.selectionStart = ta.selectionEnd = start + ins.length;
    requestPreview(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    const f = formRef.current!;
    const val = (name: string) => (f.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value;
    const body = {
      judul: val("judul"),
      slug: val("slug"),
      kategori: val("kategori"),
      ringkasan: val("ringkasan"),
      penulis: val("penulis"),
      peran: val("peran"),
      tanggal: val("tanggal"),
      baca: val("baca"),
      unggulan: val("unggulan"),
      tags: val("tags"),
      gambarAlt: val("gambarAlt"),
      coverWord: val("coverWord"),
      gambar,
      isiTeks: val("isi"),
    };
    try {
      const url = editingSlug ? `/api/posts/${editingSlug}` : "/api/posts";
      const method = editingSlug ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Gagal menyimpan.");
      await loadPosts();
      resetForm();
    } catch (e: any) {
      setError(e.message || "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slug: string) => {
    if (!confirm(`Hapus tulisan "${slug}"?`)) return;
    try {
      const res = await fetch(`/api/posts/${slug}`, { method: "DELETE" });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Gagal menghapus.");
      await loadPosts();
      if (editingSlug === slug) resetForm();
    } catch (e: any) {
      setError(e.message || "Gagal menghapus.");
    }
  };

  const handleDeleteSubscriber = async (id: number) => {
    if (!confirm("Hapus email ini dari daftar pelanggan?")) return;
    try {
      const res = await fetch("/api/subscribers", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Gagal menghapus pelanggan.");
      await loadSubscribers();
    } catch (e: any) {
      setError(e.message || "Gagal menghapus pelanggan.");
    }
  };

  const downloadSubscribersCsv = () => {
    if (!subscribers.length) return;
    const escCsv = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [
      ["email", "sumber", "tanggal_daftar"],
      ...subscribers.map((s) => [s.email, s.source, s.createdAt]),
    ];
    const csv = rows.map((row) => row.map(escCsv).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pelanggan-manggazine-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    onLogout();
  };

  return (
    <section className="section admin-sec" id="admin-panel" aria-label="Panel redaksi">
      <div className="wrap admin-grid">
        <div>
          <div className="admin-bar">
            <div>
              <p className="kicker mono">Panel redaksi</p>
              <h2 className="sec-title display" id="admin-form-title">{editingSlug ? "Sunting tulisan" : "Tulisan baru"}</h2>
            </div>
            <div className="admin-bar-actions">
              <button className="btn btn-sm btn-outline" type="button" onClick={resetForm}>+ Tulisan baru</button>
              <button className="btn btn-sm btn-outline" type="button" onClick={handleLogout}>Keluar</button>
            </div>
          </div>
          <form className="form-card admin-form" id="form-admin" ref={formRef} onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label className="field-label" htmlFor="f-judul">Judul berita</label>
              <input className="input" id="f-judul" name="judul" type="text" required maxLength={180} autoComplete="off" />
            </div>
            <div className="admin-row">
              <div className="field">
                <label className="field-label" htmlFor="f-slug">Slug URL</label>
                <input className="input" id="f-slug" name="slug" type="text" maxLength={72} autoComplete="off" placeholder="otomatis-dari-judul" />
                <p className="form-note mono">Kosongkan agar dibuat otomatis dari judul.</p>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="f-kategori">Rubrik</label>
                <select className="input" id="f-kategori" name="kategori" required>
                  {KATEGORI_LIST.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
                </select>
              </div>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="f-ringkasan">Ringkasan / dek</label>
              <textarea className="input admin-textarea-sm" id="f-ringkasan" name="ringkasan" rows={3} required maxLength={500}></textarea>
            </div>
            <div className="admin-row admin-row-3">
              <div className="field">
                <label className="field-label" htmlFor="f-penulis">Penulis</label>
                <input className="input" id="f-penulis" name="penulis" type="text" autoComplete="off" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="f-peran">Peran / afiliasi</label>
                <input className="input" id="f-peran" name="peran" type="text" autoComplete="off" />
              </div>
            </div>
            <div className="admin-row admin-row-3">
              <div className="field">
                <label className="field-label" htmlFor="f-tanggal">Tanggal terbit</label>
                <input className="input" id="f-tanggal" name="tanggal" type="date" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="f-baca">Menit baca</label>
                <input className="input" id="f-baca" name="baca" type="number" min={1} max={90} defaultValue={3} />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="f-unggulan">Penempatan</label>
                <select className="input" id="f-unggulan" name="unggulan">
                  <option value="">Biasa</option>
                  <option value="pilihan">Pilihan Redaksi</option>
                  <option value="utama">Liputan Utama (hero beranda)</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="f-tags">Tag (pisahkan koma)</label>
              <input className="input" id="f-tags" name="tags" type="text" placeholder="zine, lapak buku, indramayu" />
            </div>
            <fieldset className="admin-upload">
              <legend className="field-label">Gambar utama</legend>
              <div className="admin-row">
                <div className="field">
                  <label className="field-label" htmlFor="f-file">Unggah gambar</label>
                  <input
                    className="input admin-file"
                    id="f-file"
                    name="file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    disabled={uploading}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploading(true);
                      setUploadError("");
                      try {
                        const fd = new FormData();
                        fd.append("file", file);
                        const res = await fetch("/api/upload", { method: "POST", body: fd });
                        const data = await res.json();
                        if (!data.ok) throw new Error(data.error || "Gagal unggah.");
                        setGambar(data.url);
                      } catch (err: any) {
                        setUploadError(err.message || "Gagal unggah gambar.");
                      } finally {
                        setUploading(false);
                        e.target.value = "";
                      }
                    }}
                  />
                  {uploading && <p className="form-note mono" role="status">Mengunggah…</p>}
                  {uploadError && <p className="field-error" role="alert">{uploadError}</p>}
                </div>
              </div>
              {gambar && (
                <div className="admin-preview">
                  <Image src={gambar} alt="Pratinjau gambar" width={480} height={320} unoptimized={gambar.startsWith("blob:") || gambar.startsWith("data:")} />
                  <button
                    className="btn btn-sm btn-outline"
                    type="button"
                    onClick={async () => {
                      try { await fetch("/api/upload", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: gambar }) }); } catch {}
                      setGambar(null);
                    }}
                  >
                    Hapus gambar
                  </button>
                </div>
              )}
              <div className="admin-row">
                <div className="field">
                  <label className="field-label" htmlFor="f-gambar-alt">Teks alternatif gambar</label>
                  <input className="input" id="f-gambar-alt" name="gambarAlt" type="text" maxLength={160} />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="f-cover-word">Kata sampul (bila tanpa gambar)</label>
                  <input className="input" id="f-cover-word" name="coverWord" type="text" maxLength={40} placeholder="mis. ZINE" />
                </div>
              </div>
            </fieldset>
            <div className="field">
              <div className="admin-isi-head">
                <label className="field-label" htmlFor="f-isi">Isi tulisan</label>
                <div className="admin-toolbar" role="group" aria-label="Sisipkan format">
                  <button className="btn btn-sm btn-outline" type="button" onClick={() => insertBlock("h2")}>+ Subjudul</button>
                  <button className="btn btn-sm btn-outline" type="button" onClick={() => insertBlock("q")}>+ Kutipan</button>
                  <button className="btn btn-sm btn-outline" type="button" onClick={() => insertBlock("ul")}>+ Daftar</button>
                  <button className="btn btn-sm btn-outline" type="button" onClick={() => insertBlock("ol")}>+ Daftar nomor</button>
                </div>
              </div>
              <textarea className="input admin-isi" id="f-isi" name="isi" ref={isiRef} rows={18} required onChange={(e) => requestPreview(e.target.value)}></textarea>
              <p className="form-note mono">Pisahkan paragraf dengan baris kosong. “## Subjudul”, “&gt; Kutipan”, “- Daftar”, “1. Daftar nomor”.</p>
              <div className="admin-pratinjau-wrap">
                <p className="admin-pratinjau-label mono">Pratinjau isi</p>
                <div className="admin-pratinjau prose" role="region" aria-label="Pratinjau isi tulisan" tabIndex={0}
                  dangerouslySetInnerHTML={{ __html: previewHtml || '<p class="admin-pratinjau-kosong">Pratinjau muncul di sini saat kamu menulis.</p>' }} />
              </div>
            </div>
            {error && <p className="field-error" role="alert">{error}</p>}
            <div className="admin-form-actions">
              <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Menyimpan…" : "Simpan & terbitkan"}</button>
              <button className="btn btn-outline" type="button" onClick={resetForm}>Batal</button>
            </div>
          </form>
        </div>
        <aside className="admin-side" aria-label="Daftar tulisan">
          <div className="side-box">
            <h2 className="side-box-h mono">Arsip tulisan ({posts.length})</h2>
            {listLoading ? (
              <p className="form-note mono">Memuat…</p>
            ) : (
              <ul className="admin-list">
                {posts.map((p) => (
                  <li key={p.slug} className="admin-item">
                    <button type="button" onClick={() => loadIntoForm(p)} style={{ all: "unset", cursor: "pointer", flex: 1 }}>
                      <span className="mono" style={{ fontSize: ".7rem", opacity: .6 }}>{p.tanggal} · {p.kategori}</span>
                      <strong style={{ display: "block" }}>{p.judul}</strong>
                    </button>
                    <button type="button" className="btn btn-sm btn-outline" onClick={() => handleDelete(p.slug)}>Hapus</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="side-box admin-subs">
            <div className="admin-subs-head">
              <h2 className="side-box-h mono">Pelanggan surat ({subscribers.length})</h2>
              {subscribers.length > 0 && <button type="button" className="btn btn-sm btn-outline" onClick={downloadSubscribersCsv}>Unduh CSV</button>}
            </div>
            {subsLoading ? (
              <p className="form-note mono">Memuat…</p>
            ) : subscribers.length ? (
              <ul className="admin-list admin-sub-list">
                {subscribers.map((s) => (
                  <li key={s.id} className="admin-item admin-sub-item">
                    <div className="admin-item-info">
                      <strong className="admin-sub-email">{s.email}</strong>
                      <span className="admin-item-meta">{new Date(s.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</span>
                    </div>
                    <button type="button" className="btn btn-sm btn-outline" onClick={() => handleDeleteSubscriber(s.id)}>Hapus</button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="admin-empty">Belum ada pelanggan.</p>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
