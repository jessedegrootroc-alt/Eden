import { and, asc, eq, isNotNull, lte } from "drizzle-orm";
import { db, schema } from "@/db";
import { getWorkspaceId } from "./workspace";
import type { PostRow } from "./publish-consts";

export async function getPlan(): Promise<"free" | "pro"> {
  const ws = await getWorkspaceId();
  const [w] = await db.select({ plan: schema.workspace.plan }).from(schema.workspace).where(eq(schema.workspace.id, ws)).limit(1);
  return w?.plan ?? "free";
}

/** Scheduled posts whose time has come become "due": ready for you to post. Webjoy has no platform API access, so it never posts on its own. */
export async function publishDue() {
  const ws = await getWorkspaceId();
  const p = schema.scheduledPost;
  await db.update(p).set({ status: "due" })
    .where(and(eq(p.workspaceId, ws), eq(p.status, "scheduled"), isNotNull(p.scheduledAt), lte(p.scheduledAt, new Date())));
}

export async function listPosts(): Promise<PostRow[]> {
  await publishDue();
  const ws = await getWorkspaceId();
  const rows = await db.select().from(schema.scheduledPost).where(eq(schema.scheduledPost.workspaceId, ws)).orderBy(asc(schema.scheduledPost.scheduledAt));
  return rows.map((r) => ({
    id: r.id, body: r.body, platforms: r.platforms, status: r.status as PostRow["status"],
    scheduledAt: r.scheduledAt?.toISOString() ?? null, publishedAt: r.publishedAt?.toISOString() ?? null,
  }));
}
