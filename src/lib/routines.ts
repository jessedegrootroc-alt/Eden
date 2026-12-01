import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { runPromptAsChat } from "./joy-run";

type R = { frequency: string; timeOfDay: string; createdAt: Date; lastRunAt: Date | null };

function atTime(d: Date, time: string) {
  const [h, m] = time.split(":").map(Number);
  const x = new Date(d); x.setHours(h, m, 0, 0); return x;
}

/** When the routine should run next (server-local time). */
export function nextRun(r: R): Date {
  if (!r.lastRunAt) {
    const first = atTime(r.createdAt, r.timeOfDay);
    if (first <= r.createdAt) first.setDate(first.getDate() + 1);
    return first;
  }
  const n = atTime(r.lastRunAt, r.timeOfDay);
  if (r.frequency === "daily") n.setDate(n.getDate() + 1);
  else if (r.frequency === "weekly") n.setDate(n.getDate() + 7);
  else n.setMonth(n.getMonth() + 1);
  return n;
}

export async function executeRoutine(id: string, ws?: string) {
  const [r] = await db.select().from(schema.routine).where(ws ? and(eq(schema.routine.id, id), eq(schema.routine.workspaceId, ws)) : eq(schema.routine.id, id)).limit(1);
  if (!r) return null;
  const chatId = await runPromptAsChat(r.workspaceId, { title: `${r.name}`, prompt: r.prompt });
  await db.update(schema.routine).set({ lastRunAt: new Date(), lastChatId: chatId }).where(eq(schema.routine.id, r.id));
  return chatId;
}

let running = false;
export async function runDueRoutines() {
  if (running) return 0;
  running = true;
  try {
    const all = await db.select().from(schema.routine).where(eq(schema.routine.enabled, true));
    const now = new Date();
    let n = 0;
    for (const r of all) {
      if (nextRun(r) <= now) { try { await executeRoutine(r.id); n++; } catch { /* try again next tick */ } }
    }
    return n;
  } finally { running = false; }
}
