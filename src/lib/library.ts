import { and, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import { getWorkspaceId } from "./workspace";

import type { TabKey } from "./library-tabs";
export { TABS, type TabKey } from "./library-tabs";

const SOCIAL = ["x", "linkedin", "instagram", "threads", "youtube", "tiktok"];

function tabFilter(tab: TabKey): SQL | undefined {
  const c = schema.card;
  switch (tab) {
    case "reading": return and(eq(c.type, "link"), or(inArray(c.source, ["web", "substack"]), sql`${c.source} is null`));
    case "social": return and(eq(c.type, "link"), inArray(c.source, SOCIAL));
    case "cards": return and(eq(c.type, "note"), eq(c.isHighlight, false));
    case "highlights": return eq(c.isHighlight, true);
    case "docs": return eq(c.type, "doc");
    case "images": return eq(c.type, "image");
    case "pdfs": return eq(c.type, "pdf");
    case "tables": return eq(c.type, "table");
  }
}

export type LibraryCard = typeof schema.card.$inferSelect & { tags: string[] };

export async function listCards(opts: { q?: string; tab?: TabKey; tag?: string }): Promise<LibraryCard[]> {
  const ws = await getWorkspaceId();
  const c = schema.card;
  const where: (SQL | undefined)[] = [eq(c.workspaceId, ws)];
  if (opts.tab) where.push(tabFilter(opts.tab));

  let q = opts.q?.trim() ?? "";
  let tagName = opts.tag;
  if (q.startsWith("#")) { tagName = q.slice(1); q = ""; }
  if (q) {
    const like = `%${q.replace(/[%_]/g, "\\$&")}%`;
    where.push(or(ilike(c.title, like), ilike(c.url, like), sql`${c.body}::text ilike ${like}`));
  }
  if (tagName) {
    where.push(sql`exists (select 1 from card_tag ct join tag t on t.id = ct.tag_id where ct.card_id = ${c.id} and t.name ilike ${tagName})`);
  }

  const rows = await db.select().from(c).where(and(...where)).orderBy(desc(c.createdAt)).limit(200);
  if (!rows.length) return [];
  const tagRows = await db
    .select({ cardId: schema.cardTag.cardId, name: schema.tag.name })
    .from(schema.cardTag)
    .innerJoin(schema.tag, eq(schema.tag.id, schema.cardTag.tagId))
    .where(inArray(schema.cardTag.cardId, rows.map((r) => r.id)));
  const byCard = new Map<string, string[]>();
  for (const t of tagRows) byCard.set(t.cardId, [...(byCard.get(t.cardId) ?? []), t.name]);
  return rows.map((r) => ({ ...r, tags: byCard.get(r.id) ?? [] }));
}

export async function listTags(): Promise<string[]> {
  const ws = await getWorkspaceId();
  const rows = await db.select({ name: schema.tag.name }).from(schema.tag).where(eq(schema.tag.workspaceId, ws)).orderBy(schema.tag.name);
  return rows.map((r) => r.name);
}
