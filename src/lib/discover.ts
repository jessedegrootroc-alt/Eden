import { and, arrayContains, desc, eq, gte, ilike, or, sql, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import { getWorkspaceId } from "./workspace";

import { PLATFORMS, type ChipKey } from "./discover-consts";

export type FeedPost = typeof schema.discoverPost.$inferSelect & { saved: boolean };

export async function listPosts(o: { q?: string; platform?: string; chip?: ChipKey; topic?: string }): Promise<FeedPost[]> {
  const p = schema.discoverPost;
  const where: (SQL | undefined)[] = [];
  if (o.q?.trim()) {
    const like = `%${o.q.trim().replace(/[%_]/g, "\\$&")}%`;
    where.push(or(ilike(p.text, like), ilike(p.authorName, like), ilike(p.handle, like)));
  }
  if (o.platform && (PLATFORMS as readonly string[]).includes(o.platform)) where.push(eq(p.platform, o.platform));
  if (o.topic) where.push(arrayContains(p.topics, [o.topic]));
  switch (o.chip) {
    case "posts": where.push(sql`${p.media} <> 'video'`); break;
    case "breakouts": where.push(gte(p.outlier, 15)); break;
    case "gems": where.push(and(sql`${p.followers} < 10000`, gte(p.outlier, 5))); break;
    case "viral": where.push(gte(p.postedAt, new Date(Date.now() - 7 * 86_400_000))); break;
    case "greats": where.push(gte(p.likes, 50_000)); break;
  }
  const rows = await db.select().from(p).where(and(...where)).orderBy(o.chip === "viral" ? desc(p.views) : desc(p.outlier)).limit(60);
  if (!rows.length) return [];

  const ws = await getWorkspaceId();
  const saved = await db.select({ id: sql<string>`${schema.card.body}->>'discoverPostId'` }).from(schema.card)
    .where(and(eq(schema.card.workspaceId, ws), sql`${schema.card.body}->>'discoverPostId' is not null`));
  const savedIds = new Set(saved.map((s) => s.id));
  return rows.map((r) => ({ ...r, saved: savedIds.has(r.id) }));
}
