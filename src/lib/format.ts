// Format isi tulisan: parser teks editor, renderer HTML, dan kebalikannya.
// Dipakai bersama oleh public pages, admin preview, dan API.
// Exact port of tools/format.mjs

export const esc = (s: string): string =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

export interface IsiBlock {
  p?: string;
  h2?: string;
  q?: string;
  by?: string;
  ul?: string[];
  ol?: string[];
}

// Teks editor sederhana -> blok isi artikel.
//   Paragraf biasa (baris kosong = paragraf baru)
//   ## Subjudul        (spasi setelah ## opsional: ##oke juga subjudul)
//   > Kutipan          (baris terakhir "> — Sumber" menjadi atribusi)
//   - poin daftar      (spasi opsional: -itu juga poin)
//   1. poin bernomor
export function parseIsi(teks: string): IsiBlock[] {
  const lines = String(teks || "")
    .replace(/\r\n?/g, "\n")
    .split("\n");
  const blocks: IsiBlock[] = [];
  const isH = (l: string) => /^#{2,3}\s*\S/.test(l);
  const isQ = (l: string) => /^>/.test(l);
  const isUl = (l: string) => /^[-*]\s*\S/.test(l) && !/^[-*]{2,}/.test(l);
  const isOl = (l: string) => /^\d+[.)]\s+\S/.test(l);
  const khusus = (l: string) => isH(l) || isQ(l) || isUl(l) || isOl(l);
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }

    if (isH(line)) {
      const h = line.replace(/^#{2,3}\s*/, "").trim();
      if (h) blocks.push({ h2: h });
      i++;
      continue;
    }

    if (isQ(line)) {
      const baris: string[] = [];
      while (i < lines.length && isQ(lines[i].trim())) {
        baris.push(lines[i].trim().replace(/^>\s?/, "").trim());
        i++;
      }
      let by = "";
      if (baris.length > 1 && /^(—|–|--)\s*/.test(baris[baris.length - 1])) {
        by = baris.pop()!.replace(/^(—|–|--)\s*/, "").trim();
      }
      const q = baris.filter(Boolean).join(" ");
      if (q) blocks.push(by ? { q, by } : { q });
      continue;
    }

    if (isUl(line)) {
      const items: string[] = [];
      while (i < lines.length && isUl(lines[i].trim())) {
        const isi = lines[i].trim().replace(/^[-*]\s*/, "").trim();
        if (isi) items.push(isi);
        i++;
      }
      if (items.length) blocks.push({ ul: items });
      continue;
    }

    if (isOl(line)) {
      const items: string[] = [];
      while (i < lines.length && isOl(lines[i].trim())) {
        const isi = lines[i].trim().replace(/^\d+[.)]\s*/, "").trim();
        if (isi) items.push(isi);
        i++;
      }
      if (items.length) blocks.push({ ol: items });
      continue;
    }

    const par: string[] = [];
    while (i < lines.length && lines[i].trim() && !khusus(lines[i].trim())) {
      par.push(lines[i].trim());
      i++;
    }
    if (par.length) blocks.push({ p: par.join(" ") });
  }

  return blocks;
}

// Blok isi -> teks editor (untuk menyunting tulisan yang sudah tersimpan).
export function isiKeTeks(isi: IsiBlock[] = []): string {
  return isi
    .map((b) => {
      if (b.p) return b.p;
      if (b.h2) return "## " + b.h2;
      if (b.q) return "> " + b.q + (b.by ? "\n> — " + b.by : "");
      if (b.ul) return b.ul.map((li) => "- " + li).join("\n");
      if (b.ol) return b.ol.map((li, i) => `${i + 1}. ${li}`).join("\n");
      return "";
    })
    .filter(Boolean)
    .join("\n\n");
}

// Blok isi -> HTML aman (semua teks di-escape).
export function renderIsi(isi: IsiBlock[] = [], { dropcap = true } = {}): string {
  let paragrafPertama = true;
  return isi
    .map((b) => {
      if (b.p) {
        const kelas = dropcap && paragrafPertama ? ' class="has-dropcap"' : "";
        paragrafPertama = false;
        return `<p${kelas}>${esc(b.p)}</p>`;
      }
      if (b.h2) return `<h2>${esc(b.h2)}</h2>`;
      if (b.q) {
        return `<blockquote class="pull"><p>“${esc(b.q)}”</p>${b.by ? `<cite>— ${esc(b.by)}</cite>` : ""}</blockquote>`;
      }
      if (b.ul) return `<ul>${b.ul.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>`;
      if (b.ol) return `<ol>${b.ol.map((li) => `<li>${esc(li)}</li>`).join("")}</ol>`;
      return "";
    })
    .join("\n      ");
}