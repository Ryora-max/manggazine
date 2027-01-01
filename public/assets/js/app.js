/* Manggazine — interaksi ringan tanpa dependensi eksternal. */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const metaEmail = $('meta[name="redaksi-email"]');
  const EMAIL_REDAKSI = (metaEmail && metaEmail.content) || "redaksi@manggazine.example";

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-show"), 2800);
  }

  /* ---------- header: rapatkan ticker saat digulir ---------- */
  const head = $("#site-head");
  if (head) {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        head.classList.toggle("is-scrolled", window.scrollY > 90);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- menu seluler: fallback bila Popover API tak ada ---------- */
  const menuBtn = $(".menu-btn");
  const menu = $("#menu-mobile");
  if (menuBtn && menu && !("popover" in HTMLElement.prototype)) {
    menu.hidden = true;
    menu.classList.add("is-fallback");
    menuBtn.setAttribute("aria-expanded", "false");
    const setOpen = (open) => {
      menu.hidden = !open;
      menuBtn.setAttribute("aria-expanded", String(open));
    };
    menuBtn.addEventListener("click", () => setOpen(menu.hidden));
    const closeBtn = $(".menu-close", menu);
    if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menu.hidden) {
        setOpen(false);
        menuBtn.focus();
      }
    });
    document.addEventListener("click", (e) => {
      if (!menu.hidden && !menu.contains(e.target) && !menuBtn.contains(e.target)) setOpen(false);
    });
  }

  /* ---------- filter rubrik + muat lebih banyak ---------- */
  function initDaftar(scope) {
    const list = $("[data-list]", scope);
    if (!list) return;
    const cards = $$(":scope > .card", list);
    const chips = $$("[data-filter]", scope);
    const more = $(".js-more", scope);
    const count = $("[data-count]", scope);
    const per = Math.max(1, parseInt(list.dataset.page || "6", 10));
    let filter = "all";
    let shown = per;

    const cocok = (c) => filter === "all" || c.dataset.kat === filter;

    function render() {
      const cocokCards = cards.filter(cocok);
      cards.forEach((c) => {
        const idx = cocokCards.indexOf(c);
        c.hidden = !(idx !== -1 && idx < shown);
      });
      const total = cocokCards.length;
      if (count) {
        count.textContent =
          total === 0
            ? "Belum ada tulisan di rubrik ini."
            : `Menampilkan ${Math.min(shown, total)} dari ${total} tulisan`;
      }
      if (more) {
        const sisa = Math.max(0, total - shown);
        more.hidden = sisa === 0;
        more.textContent = sisa > 0 ? `Muat lebih banyak (+${Math.min(per, sisa)})` : "Muat lebih banyak";
      }
    }

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        filter = chip.dataset.filter || "all";
        shown = per;
        chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
        render();
      });
    });
    if (more) more.addEventListener("click", () => { shown += per; render(); });
    render();
  }
  $$("[data-daftar]").forEach(initDaftar);

  /* ---------- pencarian ---------- */
  const hasil = $("#hasil-cari");
  if (hasil) {
    const data = Array.isArray(window.MANGGACARI) ? window.MANGGACARI : [];
    const info = $("#cari-info");
    const form = $("#form-cari");
    const input = $("#q-cari");
    const q = (new URLSearchParams(window.location.search).get("q") || "").trim();
    if (input) input.value = q;

    const el = (tag, cls, text) => {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text != null) node.textContent = text;
      return node;
    };

    function buatKartu(item) {
      const card = el("article", "card");
      card.dataset.kat = item.kategori;

      const media = el("a", item.gambar ? "card-media" : "card-media card-cover");
      media.href = item.url;
      media.tabIndex = -1;
      media.setAttribute("aria-hidden", "true");
      if (item.gambar) {
        const img = el("img");
        img.src = "/" + item.gambar;
        img.alt = "";
        img.width = 1200;
        img.height = 800;
        img.loading = "lazy";
        img.decoding = "async";
        media.append(img);
      } else {
        media.dataset.kat = item.kategori;
        media.append(
          el("span", "cover-top mono", `${item.label} / Manggazine`),
          el("span", "cover-word display", item.coverWord || item.label),
          el("span", "cover-mark", "★")
        );
      }

      const body = el("div", "card-body");
      const meta = el("div", "card-meta");
      const chip = el("a", "chip", item.label);
      chip.dataset.kat = item.kategori;
      chip.href = item.rubrikUrl;
      const time = el("time", "mono", item.tanggalTeks);
      time.dateTime = item.tanggal;
      meta.append(chip, time);

      const title = el("h2", "card-title display");
      const link = el("a", null, item.judul);
      link.href = item.url;
      title.append(link);

      body.append(
        meta,
        title,
        el("p", "card-sum", item.ringkasan),
        el("p", "card-foot mono", `${item.penulis} · ${item.baca} menit baca`)
      );
      card.append(media, body);
      return card;
    }

    function kotakKosong(judul, teks, tautan) {
      const box = el("div", "cari-empty");
      box.append(el("h2", null, judul), el("p", null, teks));
      if (tautan) {
        const a = el("a", "btn btn-outline", tautan.label);
        a.href = tautan.href;
        box.append(a);
      }
      return box;
    }

    function cari() {
      hasil.replaceChildren();
      if (!q) {
        if (info) info.textContent = "Ketik kata kunci untuk mulai mencari.";
        hasil.append(
          kotakKosong(
            "Mulai dari satu kata kunci",
            "Cari judul, topik, atau tag seperti “zine”, “mangga”, atau “pesisir”."
          )
        );
        return;
      }
      const kata = q.toLowerCase().split(/\s+/).filter(Boolean);
      const temuan = data.filter((it) => kata.every((k) => it.teks.includes(k)));
      if (info) info.textContent = `${temuan.length} tulisan ditemukan untuk “${q}”`;
      document.title = `Hasil pencarian “${q}” — Manggazine`;
      if (!temuan.length) {
        hasil.append(
          kotakKosong(
            "Belum ada yang cocok",
            `Tidak ada tulisan yang cocok dengan “${q}”. Coba kata kunci lain atau telusuri rubrik.`,
            { label: "Lihat semua berita", href: "/rubrik" }
          )
        );
        return;
      }
      temuan.forEach((it) => hasil.append(buatKartu(it)));
    }

    cari();
    if (form) {
      form.addEventListener("submit", (e) => {
        const v = input ? input.value.trim() : "";
        if (!v) {
          e.preventDefault();
          if (input) input.focus();
        }
      });
    }
  }

  /* ---------- halaman artikel: progres baca + bagikan ---------- */
  const artikel = $("[data-artikel]");
  if (artikel) {
    const bar = $(".progress span");
    if (bar) {
      let ticking = false;
      const update = () => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        bar.style.transform = `scaleX(${p})`;
        ticking = false;
      };
      const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      update();
    }

    const shareUrl = window.location.href;
    const shareTitle = document.title.replace(/ — Manggazine$/, "");
    $$("[data-share]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const jenis = btn.dataset.share;
        if (jenis === "copy") {
          try {
            if (navigator.clipboard && window.isSecureContext) {
              await navigator.clipboard.writeText(shareUrl);
            } else {
              const t = document.createElement("textarea");
              t.value = shareUrl;
              t.style.position = "fixed";
              t.style.opacity = "0";
              document.body.append(t);
              t.select();
              document.execCommand("copy");
              t.remove();
            }
            toast("Tautan artikel disalin.");
          } catch {
            toast("Salin manual: " + shareUrl);
          }
          return;
        }
        let target = "";
        if (jenis === "wa") target = "https://wa.me/?text=" + encodeURIComponent(`${shareTitle} ${shareUrl}`);
        if (jenis === "x")
          target =
            "https://x.com/intent/post?text=" +
            encodeURIComponent(shareTitle) +
            "&url=" +
            encodeURIComponent(shareUrl);
        if (jenis === "fb") target = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(shareUrl);
        if (target) window.open(target, "_blank", "noopener,noreferrer");
      });
    });
  }

  /* ---------- newsletter (mailto) ---------- */
  $$(".js-newsletter").forEach((form) => {
    const input = $("input[type=email]", form);
    const err = $("[data-error]", form);
    const status = $("[data-status]", form);
    if (!input || !err || !status) return;

    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true" && EMAIL_RE.test(input.value.trim())) {
        input.removeAttribute("aria-invalid");
        err.textContent = "";
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = input.value.trim();
      if (!EMAIL_RE.test(v)) {
        input.setAttribute("aria-invalid", "true");
        err.textContent = "Masukkan alamat email yang valid, contoh: nama@email.com.";
        input.focus();
        return;
      }
      input.removeAttribute("aria-invalid");
      err.textContent = "";
      status.textContent = "Membuka aplikasi emailmu untuk menyelesaikan pendaftaran…";
      const subject = "Langganan Surat dari Kota Mangga";
      const body = `Halo Redaksi Manggazine,\n\nSaya ingin berlangganan newsletter Surat dari Kota Mangga.\n\nEmail: ${v}\n\nTerima kasih.`;
      window.location.href = `mailto:${EMAIL_REDAKSI}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  });

  /* ---------- formulir kirim tulisan (validasi + mailto) ---------- */
  const formKirim = $("#form-kirim");
  if (formKirim) {
    const aturan = {
      nama: { cek: (v) => v.length >= 2, pesan: "Tulis nama lengkapmu (minimal 2 huruf)." },
      email: { cek: (v) => EMAIL_RE.test(v), pesan: "Masukkan alamat email yang valid, contoh: nama@email.com." },
      jenis: { cek: (v) => v !== "", pesan: "Pilih jenis kiriman dulu." },
      judul: { cek: (v) => v.length >= 4, pesan: "Tulis judul tulisan (minimal 4 huruf)." },
      pesan: { cek: (v) => v.length >= 20, pesan: "Ceritakan sedikit lebih panjang (minimal 20 huruf)." },
    };
    const fields = Object.keys(aturan).map((name) => ({
      name,
      input: formKirim.elements[name],
      err: document.getElementById(`err-${name}`),
      ...aturan[name],
    })).filter((f) => f.input);

    function validasi(f) {
      const ok = f.cek((f.input.value || "").trim());
      if (ok) {
        f.input.removeAttribute("aria-invalid");
        if (f.err) f.err.textContent = "";
      } else {
        f.input.setAttribute("aria-invalid", "true");
        if (f.err) f.err.textContent = f.pesan;
      }
      return ok;
    }

    fields.forEach((f) => {
      const evt = f.input.tagName === "SELECT" ? "change" : "input";
      f.input.addEventListener(evt, () => {
        if (f.input.getAttribute("aria-invalid") === "true") validasi(f);
      });
    });

    formKirim.addEventListener("submit", (e) => {
      e.preventDefault();
      const status = $("[data-status]", formKirim);
      let pertama = null;
      fields.forEach((f) => {
        const ok = validasi(f);
        if (!ok && !pertama) pertama = f.input;
      });
      if (pertama) {
        if (status) status.textContent = "Masih ada isian yang perlu diperbaiki sebelum dikirim.";
        pertama.focus();
        return;
      }
      const data = Object.fromEntries(fields.map((f) => [f.name, f.input.value.trim()]));
      const subject = `[Kirim Tulisan] ${data.jenis}: ${data.judul}`;
      const body = `Halo Redaksi Manggazine,\n\nSaya mengirimkan tulisan untuk Manggazine.\n\nNama: ${data.nama}\nEmail: ${data.email}\nJenis kiriman: ${data.jenis}\nJudul: ${data.judul}\n\nIsi / ringkasan:\n${data.pesan}\n\nTerima kasih.`;
      if (status)
        status.textContent =
          "Membuka aplikasi emailmu dengan draf tulisan. Tekan kirim di aplikasi email untuk mengirimkannya ke redaksi.";
      window.location.href = `mailto:${EMAIL_REDAKSI}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }
})();
