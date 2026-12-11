import { and, desc, eq, inArray, or, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { getWorkspaceId } from "./workspace";

export type HomeCard = { id: string; title: string; type: string; source: string | null; url: string | null; excerpt: string };

const asCard = (r: { id: string; title: string; type: string; source: string | null; url: string | null; body: unknown }): HomeCard => {
  const b = (r.body ?? {}) as { excerpt?: string; text?: string };
  return { id: r.id, title: r.title, type: r.type, source: r.source, url: r.url, excerpt: (b.excerpt || b.text || "").slice(0, 160) };
};

const COLUMNS = {
  id: schema.card.id, title: schema.card.title, type: schema.card.type,
  source: schema.card.source, url: schema.card.url, body: schema.card.body,
};

/** What you last opened or made, so the home screen picks up where you left off. */
export async function recentCards(limit = 4): Promise<HomeCard[]> {
  const ws = await getWorkspaceId();
  const rows = await db.select(COLUMNS).from(schema.card)
    .where(eq(schema.card.workspaceId, ws))
    .orderBy(desc(schema.card.updatedAt))
    .limit(limit);
  return rows.map(asCard);
}

/** Saved links you have not read yet: no article text pulled in, nothing highlighted. */
export async function readingList(limit = 4): Promise<HomeCard[]> {
  const ws = await getWorkspaceId();
  const rows = await db.select(COLUMNS).from(schema.card)
    .where(and(
      eq(schema.card.workspaceId, ws),
      eq(schema.card.type, "link"),
      eq(schema.card.isHighlight, false),
      or(inArray(schema.card.source, ["web", "substack"]), sql`${schema.card.source} is null`),
    ))
    .orderBy(desc(schema.card.createdAt))
    .limit(limit);
  return rows.map(asCard);
}
