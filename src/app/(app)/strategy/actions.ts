"use server";

import { revalidatePath } from "next/cache";
import { and, eq, max } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getWorkspaceId } from "@/lib/workspace";
import { exampleStrategy, generateWithAi, hasAiKey, type Generated } from "@/lib/strategy-gen";

const TONES = ["blue", "mint", "yellow", "pink"];

const answersSchema = z.object({
  niche: z.string().trim().min(2, "Vertel kort waar je content over gaat.").max(300),
  audience: z.string().trim().min(2, "Vertel kort voor wie je het maakt.").max(300),
  goal: z.string().min(1), platforms: z.array(z.string()).min(1, "Kies minstens één platform."),
  tone: z.string().min(1), hours: z.string().min(1),
});

export type GenerateResult = { ok: true; source: "ai" | "example" } | { ok: false; error: string; canUseExample?: boolean };

async function persist(answers: Record<string, unknown>, g: Generated | null, source: "ai" | "example" | "scratch") {
  const ws = await getWorkspaceId();
  await db.delete(schema.strategy).where(eq(schema.strategy.workspaceId, ws));
  const [s] = await db.insert(schema.strategy).values({ workspaceId: ws, answers, source }).returning();
  const pillars = g?.pillars ?? [1, 2, 3].map((i) => ({ name: `Pijler ${i}`, description: "", topics: [] as Generated["pillars"][number]["topics"] }));
  for (const [i, p] of pillars.entries()) {
    const [row] = await db.insert(schema.pillar).values({ workspaceId: ws, strategyId: s.id, name: p.name, description: p.description, tone: TONES[i % TONES.length], position: i }).returning();
    if (p.topics.length) await db.insert(schema.topic).values(p.topics.map((t, j) => ({ workspaceId: ws, pillarId: row.id, title: t.title, stat: t.stat, rising: t.rising, position: j })));
  }
  revalidatePath("/strategy");
}

export async function generateStrategy(raw: unknown, useExample = false): Promise<GenerateResult> {
  const parsed = answersSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Controleer je antwoorden." };
  const answers = parsed.data;
  try {
    if (useExample) { await persist(answers, exampleStrategy(answers), "example"); return { ok: true, source: "example" }; }
    if (!hasAiKey()) return { ok: false, canUseExample: true, error: "Joy is nog niet gekoppeld (er staat geen AI-sleutel ingesteld). Je kunt wel met een voorbeeldstrategie beginnen." };
    const g = await generateWithAi(answers);
    await persist(answers, g, "ai");
    return { ok: true, source: "ai" };
  } catch {
    return { ok: false, canUseExample: true, error: "Genereren is niet gelukt. Probeer het opnieuw, of begin met een voorbeeld." };
  }
}

export async function startFromScratch() {
  await persist({}, null, "scratch");
}

export async function resetStrategy() {
  const ws = await getWorkspaceId();
  await db.delete(schema.strategy).where(eq(schema.strategy.workspaceId, ws));
  revalidatePath("/strategy");
}

const titleSchema = z.string().trim().min(1).max(160);

export async function addTopic(pillarId: string, title: string): Promise<{ ok: boolean; error?: string }> {
  const t = titleSchema.safeParse(title);
  if (!z.uuid().safeParse(pillarId).success || !t.success) return { ok: false, error: "Geef het onderwerp een titel." };
  const ws = await getWorkspaceId();
  const [own] = await db.select({ id: schema.pillar.id }).from(schema.pillar).where(and(eq(schema.pillar.id, pillarId), eq(schema.pillar.workspaceId, ws))).limit(1);
  if (!own) return { ok: false, error: "Deze pijler bestaat niet meer." };
  const [m] = await db.select({ v: max(schema.topic.position) }).from(schema.topic).where(and(eq(schema.topic.pillarId, pillarId), eq(schema.topic.workspaceId, ws)));
  await db.insert(schema.topic).values({ workspaceId: ws, pillarId, title: t.data, position: (m?.v ?? -1) + 1 });
  revalidatePath("/strategy");
  return { ok: true };
}

export async function deleteTopic(id: string) {
  if (!z.uuid().safeParse(id).success) return;
  const ws = await getWorkspaceId();
  await db.delete(schema.topic).where(and(eq(schema.topic.id, id), eq(schema.topic.workspaceId, ws)));
  revalidatePath("/strategy");
}

export async function renamePillar(id: string, name: string) {
  const n = titleSchema.safeParse(name);
  if (!z.uuid().safeParse(id).success || !n.success) return;
  const ws = await getWorkspaceId();
  await db.update(schema.pillar).set({ name: n.data }).where(and(eq(schema.pillar.id, id), eq(schema.pillar.workspaceId, ws)));
  revalidatePath("/strategy");
}
