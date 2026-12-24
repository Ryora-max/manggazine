/* Panel redaksi Manggazine — tanpa dependensi eksternal. */
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const loginWrap = $("admin-login");
  const panel = $("admin-panel");
  if (!loginWrap || !panel) return;

  const form = $("form-admin");
  const loginForm = $("form-login");
  const F = {
    slugLama: $("f-slug-lama"),
    judul: $("f-judul"),
    slug: $("f-slug"),
    kategori: $("f-kategori"),
    ringkasan: $("f-ringkasan"),
    penulis: $("f-penulis"),
    peran: $("f-peran"),
    tanggal: $("f-tanggal"),
    baca: $("f-baca"),
    unggulan: $("f-unggulan"),
    tags: $("f-tags"),
    file: $("f-file"),
    fileStatus: $("f-file-status"),
    gambarAlt: $("f-gambar-alt"),
    coverWord: $("f-cover-word"),
    isi: $("f-isi"),
    formErr: $("admin-form-err"),
    simpan: $("admin-simpan"),
    judulForm: $("admin-form-title"),
    preview: $("admin-preview"),
    previewImg: $("admin-preview-img"),
    list: $("admin-list"),
    listNote: $("admin-list-note"),
    jumlah: $("admin-jumlah"),
    pratinjau: $("admin-pratinjau"),
  };

  let daftar = [];
  let gambarPath = "";
  let toastTimer;

  const bolehGerak = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function toast(pesan) {
    const el = $("toast");
    if (!el) return;
    el.textContent = pesan;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-show"), 3200);
  }

  const hariIni = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  async function api(url, { method = "GET", body } = {}) {
    const res = await fetch(url, {
      method,
      credentials: "same-origin",
      headers: body ? { "content-type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    let data = {};
    try {
      data = await res.json();
    } catch {
      /* respons bukan JSON */
    }
    if (!res.ok) {
      if (res.status === 401 && url !== "/api/login") tampilLogin();
      throw new Error(data.galat || `Permintaan gagal (${res.status}).`);
    }
    return data;
  }

  function tampilLogin() {
    loginWrap.hidden = false;
    panel.hidden = true;
  }

  function tampilPanel() {
    loginWrap.hidden = true;
    panel.hidden = false;
  }

  /* ---------- gambar ---------- */
  function setGambar(path) {
    gambarPath = path ? String(path).replace(/^\/+/, "") : "";
    if (gambarPath) {
      F.previewImg.src = "/" + gambarPath;
      F.previewImg.alt = F.gambarAlt.value.trim() || "Pratinjau gambar";
      F.preview.hidden = false;
    } else {
      F.previewImg.removeAttribute("src");
      F.preview.hidden = true;
    }
  }

  function bacaBerkas(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(new Error("Gagal membaca berkas gambar."));
      r.readAsDataURL(file);
    });
  }

  F.file.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const tipeSah = ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type);
    if (!tipeSah) {
      F.fileStatus.textContent = "Format tidak didukung. Pakai JPG, PNG, WebP, atau GIF.";
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      F.fileStatus.textContent = "Ukuran gambar melebihi 5 MB.";
      e.target.value = "";
      return;
    }
    F.fileStatus.textContent = "Mengunggah gambar…";
    try {
      const dataUrl = await bacaBerkas(file);
      const res = await api("/api/upload", { method: "POST", body: { nama: file.name, tipe: file.type, data: dataUrl } });
      setGambar(res.url);
      if (!F.gambarAlt.value.trim()) F.gambarAlt.value = F.judul.value.trim();
      F.fileStatus.textContent = `Terunggah: ${res.nama} (${Math.max(1, Math.round(res.ukuran / 1024))} KB)`;
      toast("Gambar terunggah.");
    } catch (ex) {
      F.fileStatus.textContent = ex.message;
      e.target.value = "";
    }
  });

  $("admin-hapus-gambar").addEventListener("click", () => {
    setGambar("");
    F.file.value = "";
    F.fileStatus.textContent = "";
  });

  /* ---------- pratinjau isi ---------- */
  let timerPratinjau;
  let versiPratinjau = 0;

  function pratinjauKosong() {
    versiPratinjau++;
    clearTimeout(timerPratinjau);
    F.pratinjau.replaceChildren();
    const p = document.createElement("p");
    p.className = "admin-pratinjau-kosong";
    p.textContent = "Pratinjau muncul di sini saat kamu menulis.";
    F.pratinjau.append(p);
  }

  function jadwalkanPratinjau() {
    clearTimeout(timerPratinjau);
    timerPratinjau = setTimeout(perbaruiPratinjau, 300);
  }

  async function perbaruiPratinjau() {
    const teks = F.isi.value;
    if (!teks.trim()) {
      pratinjauKosong();
      return;
    }
    const versi = ++versiPratinjau;
    try {
      const res = await api("/api/preview", { method: "POST", body: { isiTeks: teks } });
      if (versi !== versiPratinjau) return;
      F.pratinjau.innerHTML = res.html; // HTML dari server sendiri; semua teks sudah di-escape
    } catch (ex) {
      if (versi !== versiPratinjau) return;
      F.pratinjau.replaceChildren();
      const p = document.createElement("p");
      p.className = "admin-pratinjau-kosong";
      p.textContent = "Pratinjau tidak tersedia: " + ex.message;
      F.pratinjau.append(p);
    }
  }

  F.isi.addEventListener("input", jadwalkanPratinjau);

  const SISIP = {
    h2: "## Subjudul baru",
    q: "> Kutipan baru\n> — Sumber",
    ul: "- Poin pertama\n- Poin kedua",
    ol: "1. Poin pertama\n2. Poin kedua",
  };

  function sisipTeks(templat) {
    const ta = F.isi;
    const awal = ta.selectionStart ?? ta.value.length;
    const akhir = ta.selectionEnd ?? awal;
    const sebelum = ta.value.slice(0, awal);
    const sesudah = ta.value.slice(akhir);
    const barisBaru = sebelum && !sebelum.endsWith("\n") ? "\n" : "";
    const penutup = !sesudah || sesudah.startsWith("\n") ? "" : "\n";
    const sisipan = barisBaru + templat + penutup;
    ta.value = sebelum + sisipan + sesudah;
    const pos = (sebelum + sisipan).length;
    ta.focus();
    ta.setSelectionRange(pos, pos);
    jadwalkanPratinjau();
  }

  document.querySelectorAll("[data-sisip]").forEach((tombol) => {
    tombol.addEventListener("click", () => sisipTeks(SISIP[tombol.dataset.sisip] || ""));
  });

  /* ---------- daftar tulisan ---------- */
  function renderDaftar() {
    F.list.replaceChildren();
    F.jumlah.textContent = String(daftar.length);
    if (!daftar.length) {
      const li = document.createElement("li");
      li.className = "admin-empty";
      li.textContent = "Belum ada tulisan.";
      F.list.append(li);
      return;
    }
    for (const a of daftar) {
      const li = document.createElement("li");
      li.className = "admin-item";

      const info = document.createElement("div");
      info.className = "admin-item-info";
      const tag = document.createElement("span");
      tag.className = "admin-tag mono";
      const penempatan = a.unggulan === "utama" ? " · Utama" : a.unggulan === "pilihan" ? " · Pilihan" : "";
      tag.textContent = a.label + penempatan;
      const judul = document.createElement("a");
      judul.className = "admin-item-title";
      judul.href = a.url;
      judul.target = "_blank";
      judul.rel = "noopener";
      judul.textContent = a.judul;
      const meta = document.createElement("p");
      meta.className = "admin-item-meta mono";
      meta.textContent = `${a.tanggal} · ${a.penulis} · ${a.baca} mnt`;
      info.append(tag, judul, meta);

      const aksi = document.createElement("div");
      aksi.className = "admin-item-actions";
      const sunting = document.createElement("button");
      sunting.type = "button";
      sunting.className = "btn btn-sm btn-outline";
      sunting.textContent = "Sunting";
      sunting.addEventListener("click", () => isiForm(a));
      const hapus = document.createElement("button");
      hapus.type = "button";
      hapus.className = "btn btn-sm btn-primary";
      hapus.textContent = "Hapus";
      hapus.addEventListener("click", () => hapusPost(a));
      aksi.append(sunting, hapus);

      li.append(info, aksi);
      F.list.append(li);
    }
  }

  async function muatDaftar() {
    F.listNote.textContent = "Memuat…";
    try {
      const res = await api("/api/posts");
      daftar = Array.isArray(res.posts) ? res.posts : [];
      renderDaftar();
      F.listNote.textContent = "";
    } catch (ex) {
      F.listNote.textContent = ex.message;
    }
  }

  /* ---------- formulir ---------- */
  function formBaru() {
    form.reset();
    F.slugLama.value = "";
    F.judulForm.textContent = "Tulisan baru";
    F.tanggal.value = hariIni();
    F.baca.value = "3";
    F.unggulan.value = "";
    F.formErr.textContent = "";
    F.fileStatus.textContent = "";
    F.file.value = "";
    setGambar("");
    pratinjauKosong();
  }

  function isiForm(a) {
    F.slugLama.value = a.slug;
    F.judulForm.textContent = "Sunting tulisan";
    F.judul.value = a.judul || "";
    F.slug.value = a.slug || "";
    F.kategori.value = a.kategori || F.kategori.value;
    F.ringkasan.value = a.ringkasan || "";
    F.penulis.value = a.penulis || "";
    F.peran.value = a.peran || "";
    F.tanggal.value = a.tanggal || "";
    F.baca.value = String(a.baca || 3);
    F.unggulan.value = a.unggulan || "";
    F.tags.value = (a.tags || []).join(", ");
    F.gambarAlt.value = a.gambarAlt || "";
    F.coverWord.value = a.coverWord || "";
    F.isi.value = a.isiTeks || "";
    F.formErr.textContent = "";
    F.fileStatus.textContent = "";
    F.file.value = "";
    setGambar(a.gambar || "");
    perbaruiPratinjau();
    F.judulForm.scrollIntoView({ behavior: bolehGerak() ? "smooth" : "auto", block: "start" });
    F.judul.focus({ preventScroll: true });
  }

  async function hapusPost(a) {
    if (!window.confirm(`Hapus tulisan "${a.judul}"? Halaman publiknya ikut dihapus.`)) return;
    try {
      await api(`/api/posts/${encodeURIComponent(a.slug)}`, { method: "DELETE" });
      toast("Tulisan dihapus & situs dibangun ulang.");
      if (F.slugLama.value === a.slug) formBaru();
      await muatDaftar();
    } catch (ex) {
      toast(ex.message);
    }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    F.formErr.textContent = "";
    const body = {
      judul: F.judul.value.trim(),
      slug: F.slug.value.trim(),
      kategori: F.kategori.value,
      ringkasan: F.ringkasan.value.trim(),
      penulis: F.penulis.value.trim(),
      peran: F.peran.value.trim(),
      tanggal: F.tanggal.value,
      baca: Number(F.baca.value) || 3,
      unggulan: F.unggulan.value || null,
      tags: F.tags.value,
      gambar: gambarPath || null,
      gambarAlt: F.gambarAlt.value.trim(),
      coverWord: F.coverWord.value.trim(),
      isiTeks: F.isi.value,
    };
    if (body.judul.length < 4) {
      F.formErr.textContent = "Judul minimal 4 karakter.";
      F.judul.focus();
      return;
    }
    if (body.ringkasan.length < 12) {
      F.formErr.textContent = "Ringkasan minimal 12 karakter.";
      F.ringkasan.focus();
      return;
    }
    if (!body.isiTeks.trim()) {
      F.formErr.textContent = "Isi tulisan belum diisi.";
      F.isi.focus();
      return;
    }

    const lama = F.slugLama.value;
    F.simpan.disabled = true;
    F.simpan.textContent = "Menerbitkan…";
    try {
      const url = lama ? `/api/posts/${encodeURIComponent(lama)}` : "/api/posts";
      const res = await api(url, { method: lama ? "PUT" : "POST", body });
      toast(lama ? "Tulisan diperbarui & situs dibangun ulang." : "Tulisan diterbitkan & situs dibangun ulang.");
      F.slugLama.value = res.post.slug;
      F.slug.value = res.post.slug;
      F.judulForm.textContent = "Sunting tulisan";
      await muatDaftar();
    } catch (ex) {
      F.formErr.textContent = ex.message;
    } finally {
      F.simpan.disabled = false;
      F.simpan.textContent = "Simpan & terbitkan";
    }
  });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("admin-login-err");
    err.textContent = "";
    const sandi = $("admin-sandi").value;
    if (!sandi) {
      err.textContent = "Kata sandi wajib diisi.";
      $("admin-sandi").focus();
      return;
    }
    try {
      await api("/api/login", { method: "POST", body: { sandi } });
      $("admin-sandi").value = "";
      tampilPanel();
      formBaru();
      await muatDaftar();
    } catch (ex) {
      err.textContent = ex.message;
    }
  });

  $("admin-keluar").addEventListener("click", async () => {
    try {
      await api("/api/logout", { method: "POST" });
    } catch {
      /* tetap kembali ke layar masuk */
    }
    tampilLogin();
  });

  $("admin-baru").addEventListener("click", formBaru);
  $("admin-batal").addEventListener("click", formBaru);

  (async () => {
    try {
      const res = await api("/api/session");
      if (res.masuk) {
        tampilPanel();
        formBaru();
        await muatDaftar();
        return;
      }
    } catch {
      /* belum masuk / server tidak tersedia */
    }
    tampilLogin();
  })();
})();
