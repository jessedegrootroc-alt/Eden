export type Highlight = { text: string; book: string; author?: string; note?: string; tags?: string[] };

/** Kindle "My Clippings.txt": blocks separated by ==========; line 1 = title (author), line 2 = meta, then the text. */
export function parseKindle(raw: string): Highlight[] {
  const out: Highlight[] = [];
  for (const block of raw.replace(/^﻿/, "").split(/={5,}/)) {
    const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 3) continue;
    const [title, meta, ...rest] = lines;
    if (!/highlight|markering|notitie|note/i.test(meta)) continue; // skip bookmarks
    const m = title.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
    out.push({ text: rest.join(" "), book: (m?.[1] ?? title).trim(), author: m?.[2]?.trim() });
  }
  return out;
}

/** Minimal RFC-4180 CSV parser (quotes, escaped quotes, newlines in fields). */
export function parseCsv(raw: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cur = ""; let q = false;
  const s = raw.replace(/^﻿/, "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && s[i + 1] === "\n") i++; row.push(cur); cur = ""; if (row.some((x) => x !== "")) rows.push(row); row = []; }
    else cur += c;
  }
  row.push(cur); if (row.some((x) => x !== "")) rows.push(row);
  return rows;
}

/** Readwise CSV export: columns Highlight, Book Title, Book Author, Note, Tags, ... */
export function parseReadwise(raw: string): Highlight[] {
  const [head, ...rows] = parseCsv(raw);
  if (!head) return [];
  const col = (n: string) => head.findIndex((h) => h.trim().toLowerCase() === n);
  const [hi, bt, ba, no, tg] = ["highlight", "book title", "book author", "note", "tags"].map(col);
  if (hi === -1) return [];
  return rows.map((r) => ({ text: (r[hi] ?? "").trim(), book: (r[bt] ?? "").trim() || "Onbekend", author: (r[ba] ?? "").trim() || undefined, note: (r[no] ?? "").trim() || undefined, tags: (r[tg] ?? "").split(/[,;]/).map((t) => t.trim()).filter(Boolean) })).filter((h) => h.text);
}
