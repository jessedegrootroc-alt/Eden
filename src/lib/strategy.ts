import { asc, desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { getWorkspaceId } from "./workspace";

export type StrategyView = {
  id: string; source: string;
  pillars: { id: string; name: string; description: string; tone: string; topics: { id: string; title: string; stat: string | null; rising: boolean }[] }[];
};

export async function getStrategy(): Promise<StrategyView | null> {
  const ws = await getWorkspaceId();
  const [s] = await db.select().from(schema.strategy).where(eq(schema.strategy.workspaceId, ws)).orderBy(desc(schema.strategy.createdAt)).limit(1);
  if (!s) return null;
  const pillars = await db.select().from(schema.pillar).where(eq(schema.pillar.strategyId, s.id)).orderBy(asc(schema.pillar.position));
  const topics = pillars.length ? await db.select().from(schema.topic).where(inArray(schema.topic.pillarId, pillars.map((p) => p.id))).orderBy(asc(schema.topic.position)) : [];
  return {
    id: s.id, source: s.source,
    pillars: pillars.map((p) => ({ id: p.id, name: p.name, description: p.description, tone: p.tone, topics: topics.filter((t) => t.pillarId === p.id).map((t) => ({ id: t.id, title: t.title, stat: t.stat, rising: t.rising })) })),
  };
}
