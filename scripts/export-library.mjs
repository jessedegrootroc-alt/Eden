// Exports your library to one markdown file, to paste into a Claude chat alongside
// SECOND-BRAIN.md.  Usage: npm run library:export [-- bestandsnaam.md]
import { writeFileSync } from "node:fs";
import postgres from "postgres";

const out = process.argv[2] ?? "second-brain-export.md";
const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL ontbreekt in .env.local"); process.exit(1); }

const sql = postgres(url, { max: 1, prepare: false });

try {
  const [ws] = await sql`select id, name from workspace order by created_at limit 1`;
  if (!ws) { console.error("Geen workspace gevonden."); process.exit(1); }

  const cards = await sql`
    select c.id, c.type, c.title, c.body, c.url, c.source, c.is_highlight, c.created_at,
           coalesce(array_agg(t.name) filter (where t.name is not null), '{}') as tags
    from card c
    left join card_tag ct on ct.card_id = c.id
    left join tag t on t.id = ct.tag_id
    where c.workspace_id = ${ws.id}
    group by c.id
    order by c.created_at desc
  `;
  const memories = await sql`select fact from memory where workspace_id = ${ws.id} order by created_at desc`;
  const pillars = await sql`
    select p.name, p.description, coalesce(array_agg(tp.title) filter (where tp.title is not null), '{}') as topics
    from pillar p left join topic tp on tp.pillar_id = p.id
    where p.workspace_id = ${ws.id} group by p.id order by p.position
  `;

  const text = (b) => String(b?.text ?? b?.excerpt ?? "").replace(/\s+/g, " ").trim();
  const group = (rows) => rows.reduce((m, r) => ((m[r.type] ??= []).push(r), m), {});

  const highlights = cards.filter((c) => c.is_highlight);
  const rest = group(cards.filter((c) => !c.is_highlight));
  const L = [];

  L.push(`# Tweede brein van ${ws.name}`, "");
  L.push(`Geëxporteerd op ${new Date().toISOString().slice(0, 10)}. ${cards.length} items.`, "");

  if (pillars.length) {
    L.push("## Mijn contentstrategie", "");
    for (const p of pillars) {
      L.push(`### ${p.name}`, p.description || "", p.topics.length ? `Onderwerpen: ${p.topics.join(", ")}` : "", "");
    }
  }
  if (memories.length) {
    L.push("## Wat Joy over mij onthoudt", "");
    for (const m of memories) L.push(`- ${m.fact}`);
    L.push("");
  }
  if (highlights.length) {
    L.push("## Highlights", "", "Passages die ik bewust heb gemarkeerd. Deze wegen het zwaarst.", "");
    for (const h of highlights) {
      const src = h.body?.sourceTitle ? ` — uit: ${h.body.sourceTitle}` : "";
      L.push(`> ${text(h.body)}${src}`, "");
    }
  }
  const SECTIONS = [["note", "Losse ideeën"], ["doc", "Documenten"], ["link", "Bewaarde links"], ["table", "Tabellen"], ["pdf", "PDF's"], ["image", "Afbeeldingen"]];
  for (const [key, heading] of SECTIONS) {
    const rows = rest[key];
    if (!rows?.length) continue;
    L.push(`## ${heading}`, "");
    for (const r of rows) {
      const tags = r.tags.length ? ` [${r.tags.join(", ")}]` : "";
      const body = text(r.body);
      L.push(`### ${r.title}${tags}`);
      if (r.url) L.push(r.url);
      if (body) L.push(body.slice(0, 4000));
      L.push("");
    }
  }

  writeFileSync(out, L.join("\n"));
  console.log(`${cards.length} items geschreven naar ${out}`);
} catch (e) {
  console.error("Export mislukt:", e.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
