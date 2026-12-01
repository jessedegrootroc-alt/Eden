"use server";

import { revalidatePath } from "next/cache";
import { eq, and, ne } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getWorkspace } from "@/lib/workspace";

type Res = { ok: true } | { ok: false; error: string };
const fail = (error: string): Res => ({ ok: false, error });
const RESERVED = ["admin", "api", "app", "store", "p", "settings", "webjoy", "joy", "support", "help"];

const workspaceSchema = z.object({
  name: z.string().trim().min(2, "Geef je workspace een naam van minstens 2 tekens.").max(60, "Maximaal 60 tekens."),
  handle: z.string().trim().toLowerCase().max(30, "Maximaal 30 tekens.")
    .refine((v) => v === "" || v.length >= 3, "Een handle heeft minstens 3 tekens.")
    .refine((v) => v === "" || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v), "Gebruik alleen kleine letters, cijfers en streepjes.")
    .refine((v) => !RESERVED.includes(v), "Deze handle is gereserveerd."),
});

export async function updateWorkspace(raw: unknown): Promise<Res> {
  const r = workspaceSchema.safeParse(raw);
  if (!r.success) return fail(r.error.issues[0].message);
  const ws = await getWorkspace();
  const handle = r.data.handle || null;
  if (handle) {
    const [taken] = await db.select({ id: schema.workspace.id }).from(schema.workspace).where(and(eq(schema.workspace.handle, handle), ne(schema.workspace.id, ws.id))).limit(1);
    if (taken) return fail("Deze handle is al bezet. Probeer een andere.");
  }
  try {
    await db.update(schema.workspace).set({ name: r.data.name, handle }).where(eq(schema.workspace.id, ws.id));
  } catch {
    return fail("Opslaan mislukt. Probeer het opnieuw.");
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

const prefsSchema = z.object({ notifyOrders: z.boolean(), notifyWeekly: z.boolean(), notifyNews: z.boolean() });

export async function updatePrefs(raw: unknown): Promise<Res> {
  const r = prefsSchema.safeParse(raw);
  if (!r.success) return fail("Ongeldige voorkeuren.");
  const ws = await getWorkspace();
  await db.update(schema.workspace).set({ settings: r.data }).where(eq(schema.workspace.id, ws.id));
  revalidatePath("/settings");
  return { ok: true };
}

/** Billing is a stub. In development this lets you flip the plan to try gated features; in production it refuses. */
export async function setPlanDemo(plan: "free" | "pro"): Promise<Res> {
  if (process.env.NODE_ENV === "production") return fail("Facturatie is nog niet beschikbaar.");
  if (plan !== "free" && plan !== "pro") return fail("Ongeldig plan.");
  const ws = await getWorkspace();
  await db.update(schema.workspace).set({ plan }).where(eq(schema.workspace.id, ws.id));
  revalidatePath("/", "layout");
  return { ok: true };
}
