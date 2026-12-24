// Penyimpanan artikel + util teks yang dipakai generator, server, dan panel admin.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ARTIKEL } from "./content.mjs";

export { parseIsi, isiKeTeks } from "./format.mjs";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const POSTS_FILE = path.join(ROOT, "data", "posts.json");

// Artikel dari data/posts.json (hasil panel admin) bila ada; jika belum, pakai contoh di content.mjs.
export function bacaArtikel() {
  try {
    const data = JSON.parse(fs.readFileSync(POSTS_FILE, "utf8"));
    if (Array.isArray(data)) return data;
    throw new Error("bukan array");
  } catch (e) {
    if (e.code === "ENOENT") return structuredClone(ARTIKEL);
    throw new Error(`data/posts.json tidak bisa dibaca: ${e.message}`);
  }
}

export function simpanArtikel(list) {
  fs.mkdirSync(path.dirname(POSTS_FILE), { recursive: true });
  const tmp = `${POSTS_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(list, null, 2));
  fs.renameSync(tmp, POSTS_FILE);
}

export function slugify(teks) {
  return String(teks || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72)
    .replace(/-+$/g, "");
}

