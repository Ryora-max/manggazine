import { describe, it, expect } from "vitest";
import { esc, parseIsi, isiKeTeks, renderIsi, type IsiBlock } from "@/lib/format";

describe("esc", () => {
  it("escapes HTML special chars", () => {
    expect(esc("a & b")).toBe("a &amp; b");
    expect(esc("<tag>")).toBe("&lt;tag&gt;");
    expect(esc('"quotes"')).toBe("&quot;quotes&quot;");
  });
  it("handles null/undefined", () => {
    expect(esc(null as any)).toBe("null");
    expect(esc(undefined as any)).toBe("undefined");
  });
});

describe("parseIsi", () => {
  it("parses paragraphs", () => {
    const r = parseIsi("paragraf satu\n\nparagraf dua");
    expect(r).toEqual([{ p: "paragraf satu" }, { p: "paragraf dua" }]);
  });

  it("parses subjudul (##)", () => {
    const r = parseIsi("## Judul\n\nisi");
    expect(r).toEqual([{ h2: "Judul" }, { p: "isi" }]);
  });

  it("parses kutipan (>)", () => {
    const r = parseIsi("> Kutipan\n> — Sumber");
    expect(r).toEqual([{ q: "Kutipan", by: "Sumber" }]);
  });

  it("parses daftar (-)", () => {
    const r = parseIsi("- satu\n- dua");
    expect(r).toEqual([{ ul: ["satu", "dua"] }]);
  });

  it("parses daftar nomor (1.)", () => {
    const r = parseIsi("1. satu\n2. dua");
    expect(r).toEqual([{ ol: ["satu", "dua"] }]);
  });

  it("handles empty input", () => {
    expect(parseIsi("")).toEqual([]);
    expect(parseIsi("   \n\n  ")).toEqual([]);
  });
});

describe("isiKeTeks", () => {
  it("converts blocks back to text", () => {
    const blocks: IsiBlock[] = [
      { p: "paragraf" },
      { h2: "Judul" },
      { q: "Kutipan", by: "Sumber" },
      { ul: ["a", "b"] },
      { ol: ["1", "2"] },
    ];
    const out = isiKeTeks(blocks);
    expect(out).toBe("paragraf\n\n## Judul\n\n> Kutipan\n> — Sumber\n\n- a\n- b\n\n1. 1\n2. 2");
  });
});

describe("renderIsi", () => {
  it("renders HTML with escape", () => {
    const blocks: IsiBlock[] = [
      { p: 'a & b <c> "d"' },
      { h2: "Judul" },
      { q: "Kutipan", by: "Sumber" },
      { ul: ["<x>", "y"] },
      { ol: ["1", "2"] },
    ];
    const html = renderIsi(blocks);
    expect(html).toContain("a &amp; b &lt;c&gt; &quot;d&quot;");
    expect(html).toContain("<h2>Judul</h2>");
    expect(html).toContain("“Kutipan”");
    expect(html).toContain("— Sumber");
    expect(html).toContain("<ul><li>&lt;x&gt;</li><li>y</li></ul>");
    expect(html).toContain("<ol><li>1</li><li>2</li></ol>");
  });

  it("dropcap on first paragraph", () => {
    const blocks: IsiBlock[] = [{ p: "p1" }, { p: "p2" }];
    const html = renderIsi(blocks, { dropcap: true });
    expect(html).toContain('class="has-dropcap"');
    expect(html.split('class="has-dropcap"').length).toBe(2); // only once
  });
});