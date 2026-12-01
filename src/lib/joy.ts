import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { getWorkspaceId } from "./workspace";
import { nextRun } from "./routines";

export type Citation = { id: string; title: string };
export type ChatMessage = { id: string; role: "user" | "assistant"; content: string; citations: Citation[] };

const STOP = new Set(["de", "het", "een", "van", "voor", "met", "dat", "die", "dit", "wat", "hoe", "mijn", "ook", "maar", "niet", "zijn", "jij", "heb", "kan", "kun", "wil", "naar", "over", "ik"]);

export function keywords(text: string): string[] {
  return [...new Set(text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3 && !STOP.has(w)))].slice(0, 6);
}

/** Simple retrieval: library cards that mention the question's keywords, best matches first. */
export async function findRelevantCards(ws: string, question: string, limit = 4) {
  const words = keywords(question);
  if (!words.length) return [];
  const c = schema.card;
  const conds = words.flatMap((w) => { const like = `%${w.replace(/[%_]/g, "\\$&")}%`; return [ilike(c.title, like), sql`${c.body}::text ilike ${like}`]; });
  const rows = await db.select({ id: c.id, title: c.title, type: c.type, body: c.body, url: c.url }).from(c)
    .where(and(eq(c.workspaceId, ws), or(...conds))).orderBy(desc(c.createdAt)).limit(30);
  const score = (r: (typeof rows)[number]) => {
    const hay = `${r.title} ${JSON.stringify(r.body)}`.toLowerCase();
    return words.filter((w) => hay.includes(w)).length;
  };
  return rows.map((r) => ({ ...r, score: score(r) })).sort((a, b) => b.score - a.score).slice(0, limit);
}

export async function listChats(limit = 8) {
  const ws = await getWorkspaceId();
  return db.select({ id: schema.chat.id, title: schema.chat.title }).from(schema.chat).where(eq(schema.chat.workspaceId, ws)).orderBy(desc(schema.chat.updatedAt)).limit(limit);
}

export async function getChat(id: string) {
  const ws = await getWorkspaceId();
  const [c] = await db.select().from(schema.chat).where(and(eq(schema.chat.id, id), eq(schema.chat.workspaceId, ws))).limit(1);
  if (!c) return null;
  const rows = await db.select().from(schema.message).where(eq(schema.message.chatId, id)).orderBy(asc(schema.message.createdAt));
  return { chat: c, messages: rows.map((m): ChatMessage => ({ id: m.id, role: m.role as "user" | "assistant", content: m.content, citations: m.citations })) };
}

export async function listCustomAis() {
  const ws = await getWorkspaceId();
  return db.select().from(schema.customAi).where(eq(schema.customAi.workspaceId, ws)).orderBy(asc(schema.customAi.createdAt));
}

export async function listMemory() {
  const ws = await getWorkspaceId();
  return db.select().from(schema.memory).where(eq(schema.memory.workspaceId, ws)).orderBy(desc(schema.memory.createdAt));
}

export async function listRoutines() {
  const ws = await getWorkspaceId();
  const rows = await db.select().from(schema.routine).where(eq(schema.routine.workspaceId, ws)).orderBy(asc(schema.routine.createdAt));
  return rows.map((r) => ({ ...r, nextRunAt: nextRun(r).toISOString(), lastRunAt: r.lastRunAt?.toISOString() ?? null }));
}

export async function onboardingProgress() {
  const ws = await getWorkspaceId();
  const count = async (t: typeof schema.chat | typeof schema.memory | typeof schema.routine | typeof schema.customAi) =>
    (await db.select({ n: sql<number>`count(*)::int` }).from(t).where(eq(t.workspaceId, ws)))[0].n;
  const [chats, memories, routines, customs] = await Promise.all([count(schema.chat), count(schema.memory), count(schema.routine), count(schema.customAi)]);
  return { chats, memories, routines, customs };
}
