import { and, arrayContains, asc, desc, eq, gte, ilike, lte, or, sql, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import { getWorkspaceId } from "./workspace";

import { PERIODS, PLATFORMS, SORTS, type ChipKey, type PeriodKey, type SortKey } from "./discover-consts";

export type FeedPost = typeof schema.discoverPost.$inferSelect & { saved: boolean };

export type FeedOptions = {
  q?: string;
  platforms?: string[];
  chip?: ChipKey;
  topic?: string;
  sort?: SortKey;
  followersMin?: number;
  followersMax?: number;
  outlier?: number;
  percentile?: number;
  period?: PeriodKey;
  likesMin?: number;
  viewsMin?: number;
  sharesMin?: number;
  hideVideo?: boolean;
  /** Narrow to one creator, for their own page. */
  handle?: string;
  limit?: number;
};

const num = (v: number | undefined) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : undefined);

export function buildWhere(o: FeedOptions): (SQL | undefined)[] {
  const p = schema.discoverPost;
  const where: (SQL | undefined)[] = [];

  if (o.handle) where.push(eq(p.handle, o.handle));
  if (o.q?.trim()) {
    const like = `%${o.q.trim().replace(/[%_]/g, "\\$&")}%`;
    where.push(or(ilike(p.text, like), ilike(p.authorName, like), ilike(p.handle, like)));
  }

  const platforms = (o.platforms ?? []).filter((x) => (PLATFORMS as readonly string[]).includes(x));
  if (platforms.length) where.push(sql`${p.platform} in ${platforms}`);
  if (o.topic) where.push(arrayContains(p.topics, [o.topic]));
  if (o.hideVideo) where.push(sql`${p.media} <> 'video'`);

  const fMin = num(o.followersMin), fMax = num(o.followersMax);
  if (fMin) where.push(gte(p.followers, fMin));
  if (fMax) where.push(lte(p.followers, fMax));

  // A post qualifies on its outlier score OR by sitting in the creator's own top tier,
  // so a steady performer from a top-1% account is not filtered away.
  const out = num(o.outlier), pct = num(o.percentile);
  if (out && pct) where.push(or(gte(p.outlier, out), lte(p.topPercent, pct)));
  else if (out) where.push(gte(p.outlier, out));
  else if (pct) where.push(lte(p.topPercent, pct));

  if (o.period) {
    const days = PERIODS.find((x) => x.key === o.period)?.days;
    if (days) where.push(gte(p.postedAt, new Date(Date.now() - days * 86_400_000)));
  }

  const lMin = num(o.likesMin), vMin = num(o.viewsMin), sMin = num(o.sharesMin);
  if (lMin) where.push(gte(p.likes, lMin));
  if (vMin) where.push(gte(p.views, vMin));
  if (sMin) where.push(gte(p.shares, sMin));

  switch (o.chip) {
    case "posts": where.push(sql`${p.media} <> 'video'`); break;
    case "breakouts": where.push(gte(p.outlier, 15)); break;
    case "gems": where.push(and(sql`${p.followers} < 10000`, gte(p.outlier, 5))); break;
    case "viral": where.push(gte(p.postedAt, new Date(Date.now() - 7 * 86_400_000))); break;
    case "greats": where.push(gte(p.likes, 50_000)); break;
  }
  return where;
}

function orderFor(o: FeedOptions) {
  const p = schema.discoverPost;
  switch (o.sort) {
    case "likes": return desc(p.likes);
    case "views": return desc(p.views);
    case "shares": return desc(p.shares);
    case "newest": return desc(p.postedAt);
    case "relevance": return desc(p.outlier);
    default: return o.chip === "viral" ? desc(p.views) : desc(p.outlier);
  }
}

/** Marks which posts you already saved, so the feed can show it. */
export async function withSaved(rows: (typeof schema.discoverPost.$inferSelect)[]): Promise<FeedPost[]> {
  if (!rows.length) return [];
  const ws = await getWorkspaceId();
  const saved = await db.select({ id: sql<string>`${schema.card.body}->>'discoverPostId'` }).from(schema.card)
    .where(and(eq(schema.card.workspaceId, ws), sql`${schema.card.body}->>'discoverPostId' is not null`));
  const savedIds = new Set(saved.map((s) => s.id));
  return rows.map((r) => ({ ...r, saved: savedIds.has(r.id) }));
}

export async function listPosts(o: FeedOptions): Promise<FeedPost[]> {
  const rows = await db.select().from(schema.discoverPost)
    .where(and(...buildWhere(o)))
    .orderBy(orderFor(o), asc(schema.discoverPost.id))
    .limit(o.limit ?? 60);
  return withSaved(rows);
}

const int = (v: string | undefined) => { const n = Number(v); return v && Number.isFinite(n) && n > 0 ? n : undefined; };

/** Turns the URL's query string into feed options, ignoring anything it does not recognise. */
export function parseFeedParams(sp: Record<string, string | undefined>): FeedOptions {
  return {
    q: sp.q,
    platforms: sp.platforms?.split(",").filter(Boolean),
    topic: sp.topic,
    sort: SORTS.find((s) => s.key === sp.sort)?.key,
    followersMin: int(sp.fmin),
    followersMax: int(sp.fmax),
    outlier: int(sp.outlier),
    percentile: int(sp.pct),
    period: PERIODS.find((p) => p.key === sp.period)?.key,
    likesMin: int(sp.likes),
    viewsMin: int(sp.views),
    sharesMin: int(sp.shares),
    hideVideo: sp.novideo === "1",
  };
}
