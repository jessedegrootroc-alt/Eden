"use server";

import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { getWorkspaceId } from "@/lib/workspace";
import { autoTags } from "@/lib/tagging";
import { parseKindle, parseReadwise } from "@/lib/importers";

export type ImportState = { ok: true; added: number; skipped: number } | { ok: false; error: string } | null;
const MAX_BYTES = 2_000_000, MAX_ITEMS = 1000;

export async function importHighlights(_p: ImportState, fd: FormData): Promise<ImportState> {
  const kind = fd.get("kind"), file = fd.get("file");
  if (kind !== "kindle" && kind !== "readwise") return { ok: false, error: "Onbekende bron." };
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Kies eerst een bestand." };
  if (file.size > MAX_BYTES) return { ok: false, error: "Dit bestand is te groot (maximaal 2 MB)." };
  const raw = await file.text();
  const items = (kind === "kindle" ? parseKindle(raw) : parseReadwise(raw)).slice(0, MAX_ITEMS);
  if (!items.length) return { ok: false, error: kind === "kindle" ? "Geen highlights gevonden. Gebruik het bestand 'My Clippings.txt' van je Kindle." : "Geen highlights gevonden. Gebruik de CSV-export van Readwise." };

  const ws = await getWorkspaceId();
  const existing = await db.select({ t: sql<string>`${schema.card.body}->>'text'` }).from(schema.card).where(and(eq(schema.card.workspaceId, ws), eq(schema.card.source, kind)));
  const seen = new Set(existing.map((e) => e.t));
  const fresh = items.filter((h) => !seen.has(h.text));
  let added = 0;
  const tagIds = new Map<string, string>();
  for (const h of fresh) {
    const [c] = await db.insert(schema.card).values({
      workspaceId: ws, type: "note", isHighlight: true, source: kind, title: h.text.slice(0, 120),
      body: { text: h.text, excerpt: `${h.book}${h.author ? `, ${h.author}` : ""}`, note: h.note ?? "" },
    }).returning({ id: schema.card.id });
    added++;
    for (const name of new Set([...(h.tags ?? []), ...autoTags(`${h.text} ${h.book}`), "Boeken"])) {
      let id = tagIds.get(name);
      if (!id) {
        const [t] = await db.select({ id: schema.tag.id }).from(schema.tag).where(and(eq(schema.tag.name, name), eq(schema.tag.workspaceId, ws))).limit(1);
        id = t?.id ?? (await db.insert(schema.tag).values({ workspaceId: ws, name }).returning({ id: schema.tag.id }))[0].id;
        tagIds.set(name, id);
      }
      await db.insert(schema.cardTag).values({ cardId: c.id, tagId: id, workspaceId: ws }).onConflictDoNothing();
    }
  }
  revalidatePath("/library");
  return { ok: true, added, skipped: items.length - fresh.length };
}
