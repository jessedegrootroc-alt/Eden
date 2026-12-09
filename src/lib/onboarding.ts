import { and, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { getWorkspaceId } from "@/lib/workspace";

export type StartProgress = {
  strategy: boolean;
  savedPost: boolean;
  firstPost: boolean;
};

/** Welke van de drie eerste stappen deze workspace al gezet heeft. */
export async function startProgress(): Promise<StartProgress> {
  const ws = await getWorkspaceId();
  const [strategy, saved, posts] = await Promise.all([
    db.select({ id: schema.strategy.id }).from(schema.strategy)
      .where(eq(schema.strategy.workspaceId, ws)).limit(1),
    db.select({ id: schema.card.id }).from(schema.card)
      .where(and(eq(schema.card.workspaceId, ws), sql`${schema.card.body}->>'discoverPostId' is not null`)).limit(1),
    db.select({ id: schema.scheduledPost.id }).from(schema.scheduledPost)
      .where(eq(schema.scheduledPost.workspaceId, ws)).limit(1),
  ]);
  return { strategy: !!strategy[0], savedPost: !!saved[0], firstPost: !!posts[0] };
}
