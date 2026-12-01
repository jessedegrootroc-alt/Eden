"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getWorkspaceId } from "@/lib/workspace";
import { getPlan } from "@/lib/publish";
import { PLATFORM_KEYS, limitFor } from "@/lib/publish-consts";

type Res = { ok: true } | { ok: false; error: string };
const fail = (error: string): Res => ({ ok: false, error });

const input = z.object({
  id: z.uuid().nullable().optional(),
  body: z.string().trim().min(1, "Schrijf eerst je post."),
  platforms: z.array(z.enum(PLATFORM_KEYS)).min(1, "Kies minstens één platform."),
  scheduledAt: z.iso.datetime().nullable().optional(),
  mode: z.enum(["schedule", "draft"]),
});

// Plan enforcement lives on the server: never trust the client for gating.
async function requirePro(): Promise<Res | null> {
  return (await getPlan()) === "pro" ? null : fail("Publiceren hoort bij het Pro-plan.");
}

export async function savePost(raw: unknown): Promise<Res> {
  const denied = await requirePro();
  if (denied) return denied;
  const r = input.safeParse(raw);
  if (!r.success) return fail(r.error.issues[0].message);
  const { id, body, platforms, scheduledAt, mode } = r.data;

  const { limit, by } = limitFor(platforms);
  if (body.length > limit) return fail(`Je post is ${body.length - limit} tekens te lang voor ${by} (max ${limit}).`);

  let when: Date | null = null;
  if (mode === "schedule") {
    if (!scheduledAt) return fail("Kies een datum en tijd.");
    when = new Date(scheduledAt);
    if (when.getTime() < Date.now() - 60_000) return fail("Kies een moment in de toekomst.");
  } else if (scheduledAt) when = new Date(scheduledAt);

  const ws = await getWorkspaceId();
  const values = { body, platforms, scheduledAt: when, status: mode === "schedule" ? "scheduled" : "draft", publishedAt: null };
  if (id) {
    const [u] = await db.update(schema.scheduledPost).set(values).where(and(eq(schema.scheduledPost.id, id), eq(schema.scheduledPost.workspaceId, ws))).returning({ id: schema.scheduledPost.id });
    if (!u) return fail("Deze post bestaat niet meer.");
  } else await db.insert(schema.scheduledPost).values({ workspaceId: ws, ...values });
  revalidatePath("/publish");
  return { ok: true };
}

export async function deletePost(id: string): Promise<Res> {
  const denied = await requirePro();
  if (denied) return denied;
  if (!z.uuid().safeParse(id).success) return fail("Ongeldige post.");
  await db.delete(schema.scheduledPost).where(and(eq(schema.scheduledPost.id, id), eq(schema.scheduledPost.workspaceId, await getWorkspaceId())));
  revalidatePath("/publish");
  return { ok: true };
}

export async function publishNow(id: string): Promise<Res> {
  const denied = await requirePro();
  if (denied) return denied;
  if (!z.uuid().safeParse(id).success) return fail("Ongeldige post.");
  const [u] = await db.update(schema.scheduledPost).set({ status: "published", publishedAt: new Date() })
    .where(and(eq(schema.scheduledPost.id, id), eq(schema.scheduledPost.workspaceId, await getWorkspaceId()))).returning({ id: schema.scheduledPost.id });
  if (!u) return fail("Deze post bestaat niet meer.");
  revalidatePath("/publish");
  return { ok: true };
}
