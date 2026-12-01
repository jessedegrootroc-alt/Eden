"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getWorkspaceId } from "@/lib/workspace";
import { executeRoutine } from "@/lib/routines";

const uuid = z.uuid();
type Res = { ok: true } | { ok: false; error: string };
const fail = (error: string): Res => ({ ok: false, error });

// ---------- memory ----------
const fact = z.string().trim().min(2, "Schrijf iets op dat Joy moet onthouden.").max(400, "Houd het onder 400 tekens.");

export async function addMemory(value: string, source: "manual" | "chat" = "manual"): Promise<Res> {
  const f = fact.safeParse(value);
  if (!f.success) return fail(f.error.issues[0].message);
  await db.insert(schema.memory).values({ workspaceId: await getWorkspaceId(), fact: f.data, source });
  revalidatePath("/chat/memory");
  return { ok: true };
}
export async function updateMemory(id: string, value: string): Promise<Res> {
  const f = fact.safeParse(value);
  if (!uuid.safeParse(id).success || !f.success) return fail(f.success ? "Niet gevonden." : f.error.issues[0].message);
  await db.update(schema.memory).set({ fact: f.data }).where(and(eq(schema.memory.id, id), eq(schema.memory.workspaceId, await getWorkspaceId())));
  revalidatePath("/chat/memory");
  return { ok: true };
}
export async function deleteMemory(id: string) {
  if (!uuid.safeParse(id).success) return;
  await db.delete(schema.memory).where(and(eq(schema.memory.id, id), eq(schema.memory.workspaceId, await getWorkspaceId())));
  revalidatePath("/chat/memory");
}

// ---------- routines ----------
const routineSchema = z.object({
  name: z.string().trim().min(1, "Geef de routine een naam.").max(80),
  prompt: z.string().trim().min(5, "Schrijf op wat Joy moet doen.").max(2000),
  frequency: z.enum(["daily", "weekly", "monthly"]),
  timeOfDay: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Kies een geldige tijd."),
});
export async function saveRoutine(id: string | null, raw: unknown): Promise<Res> {
  const r = routineSchema.safeParse(raw);
  if (!r.success) return fail(r.error.issues[0].message);
  const ws = await getWorkspaceId();
  if (id) {
    if (!uuid.safeParse(id).success) return fail("Niet gevonden.");
    await db.update(schema.routine).set(r.data).where(and(eq(schema.routine.id, id), eq(schema.routine.workspaceId, ws)));
  } else await db.insert(schema.routine).values({ workspaceId: ws, ...r.data });
  revalidatePath("/chat/routines");
  return { ok: true };
}
export async function toggleRoutine(id: string, enabled: boolean) {
  if (!uuid.safeParse(id).success) return;
  await db.update(schema.routine).set({ enabled }).where(and(eq(schema.routine.id, id), eq(schema.routine.workspaceId, await getWorkspaceId())));
  revalidatePath("/chat/routines");
}
export async function deleteRoutine(id: string) {
  if (!uuid.safeParse(id).success) return;
  await db.delete(schema.routine).where(and(eq(schema.routine.id, id), eq(schema.routine.workspaceId, await getWorkspaceId())));
  revalidatePath("/chat/routines");
}

// ---------- custom AIs ----------
const aiSchema = z.object({
  name: z.string().trim().min(1, "Geef je AI een naam.").max(60),
  description: z.string().trim().max(200).default(""),
  systemPrompt: z.string().trim().min(10, "Beschrijf hoe deze AI zich moet gedragen (minstens 10 tekens).").max(4000),
});
export async function saveCustomAi(id: string | null, raw: unknown): Promise<Res> {
  const r = aiSchema.safeParse(raw);
  if (!r.success) return fail(r.error.issues[0].message);
  const ws = await getWorkspaceId();
  if (id) {
    if (!uuid.safeParse(id).success) return fail("Niet gevonden.");
    await db.update(schema.customAi).set(r.data).where(and(eq(schema.customAi.id, id), eq(schema.customAi.workspaceId, ws)));
  } else await db.insert(schema.customAi).values({ workspaceId: ws, ...r.data });
  revalidatePath("/chat/custom"); revalidatePath("/chat");
  return { ok: true };
}
export async function deleteCustomAi(id: string) {
  if (!uuid.safeParse(id).success) return;
  await db.delete(schema.customAi).where(and(eq(schema.customAi.id, id), eq(schema.customAi.workspaceId, await getWorkspaceId())));
  revalidatePath("/chat/custom"); revalidatePath("/chat");
}

// ---------- chats ----------
export async function deleteChat(id: string) {
  if (!uuid.safeParse(id).success) return;
  await db.delete(schema.chat).where(and(eq(schema.chat.id, id), eq(schema.chat.workspaceId, await getWorkspaceId())));
  revalidatePath("/", "layout");
  redirect("/chat");
}

export async function runRoutineNow(id: string): Promise<{ ok: true; chatId: string } | { ok: false; error: string }> {
  if (!uuid.safeParse(id).success) return { ok: false, error: "Routine niet gevonden." };
  const chatId = await executeRoutine(id, await getWorkspaceId());
  if (!chatId) return { ok: false, error: "Routine niet gevonden." };
  revalidatePath("/", "layout");
  return { ok: true, chatId };
}
