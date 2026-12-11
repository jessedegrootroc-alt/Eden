import { and, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { getWorkspaceId } from "./workspace";
import { listPosts, type FeedPost } from "./discover";

export async function listCreators() {
  const ws = await getWorkspaceId();
  const p = schema.discoverPost;
  const rows = await db.select({
    handle: p.handle, name: sql<string>`max(${p.authorName})`, followers: sql<number>`max(${p.followers})::int`,
    posts: sql<number>`count(*)::int`, best: sql<number>`max(${p.outlier})::int`, platforms: sql<string[]>`array_agg(distinct ${p.platform})`,
  }).from(p).groupBy(p.handle);
  const follows = new Set((await db.select({ h: schema.creatorFollow.handle }).from(schema.creatorFollow).where(eq(schema.creatorFollow.workspaceId, ws))).map((f) => f.h));
  return rows.map((r) => ({ ...r, following: follows.has(r.handle) })).sort((a, b) => Number(b.following) - Number(a.following) || b.best - a.best);
}

export async function listLists() {
  const ws = await getWorkspaceId();
  const l = schema.discoverList, i = schema.discoverListItem;
  return db.select({ id: l.id, name: l.name, count: sql<number>`(select count(*)::int from ${i} where ${i}.list_id = ${l.id})` }).from(l).where(eq(l.workspaceId, ws)).orderBy(l.createdAt);
}

export async function getListPosts(listId: string): Promise<FeedPost[]> {
  const ws = await getWorkspaceId();
  const rows = await db.select({ post: schema.discoverPost }).from(schema.discoverListItem)
    .innerJoin(schema.discoverPost, eq(schema.discoverPost.id, schema.discoverListItem.postId))
    .where(and(eq(schema.discoverListItem.listId, listId), eq(schema.discoverListItem.workspaceId, ws)));
  return rows.map((r) => ({ ...r.post, saved: false }));
}

export type CreatorBreakdown = { key: string; posts: number; best: number; bestPostId: string; bestText: string };
export type CreatorProfile = {
  handle: string; name: string; followers: number; platforms: string[];
  posts: number; best: number; medianOutlier: number; following: boolean;
  byPlatform: CreatorBreakdown[];
  byTopic: CreatorBreakdown[];
};

function breakdown(posts: FeedPost[], keyOf: (p: FeedPost) => string[]): CreatorBreakdown[] {
  const groups = new Map<string, FeedPost[]>();
  for (const post of posts) for (const k of keyOf(post)) (groups.get(k) ?? groups.set(k, []).get(k)!).push(post);
  return [...groups.entries()]
    .map(([key, rows]) => {
      const top = rows.reduce((a, b) => (b.outlier > a.outlier ? b : a));
      return { key, posts: rows.length, best: top.outlier, bestPostId: top.id, bestText: top.text };
    })
    .sort((a, b) => b.best - a.best);
}

/** Everything one creator's page needs: who they are, and where their best work landed. */
export async function getCreator(handle: string): Promise<{ profile: CreatorProfile; posts: FeedPost[] } | null> {
  const posts = await listPosts({ handle, limit: 200 });
  if (!posts.length) return null;

  const ws = await getWorkspaceId();
  const [follow] = await db.select().from(schema.creatorFollow)
    .where(and(eq(schema.creatorFollow.workspaceId, ws), eq(schema.creatorFollow.handle, handle))).limit(1);

  const scores = posts.map((p) => p.outlier).sort((a, b) => a - b);
  const profile: CreatorProfile = {
    handle,
    name: posts[0].authorName,
    followers: Math.max(...posts.map((p) => p.followers)),
    platforms: [...new Set(posts.map((p) => p.platform))],
    posts: posts.length,
    best: Math.max(...scores),
    medianOutlier: scores[Math.floor(scores.length / 2)],
    following: Boolean(follow),
    byPlatform: breakdown(posts, (p) => [p.platform]),
    byTopic: breakdown(posts, (p) => p.topics),
  };
  return { profile, posts };
}
