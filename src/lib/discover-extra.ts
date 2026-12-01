import { and, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { getWorkspaceId } from "./workspace";
import type { FeedPost } from "./discover";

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
