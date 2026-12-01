"use server";

import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getWorkspaceId } from "@/lib/workspace";
import { getPlan } from "@/lib/publish";

const id = z.uuid();
const id_ = id;

export async function toggleSavePost(postId: string): Promise<{ ok: boolean; saved?: boolean; error?: string }> {
  if (!id.safeParse(postId).success) return { ok: false, error: "Ongeldige post." };
  try {
    const ws = await getWorkspaceId();
    const existing = await db.select({ id: schema.card.id }).from(schema.card)
      .where(and(eq(schema.card.workspaceId, ws), sql`${schema.card.body}->>'discoverPostId' = ${postId}`)).limit(1);
    if (existing[0]) {
      await db.delete(schema.card).where(eq(schema.card.id, existing[0].id));
      revalidatePath("/discover"); revalidatePath("/library");
      return { ok: true, saved: false };
    }
    const [post] = await db.select().from(schema.discoverPost).where(eq(schema.discoverPost.id, postId)).limit(1);
    if (!post) return { ok: false, error: "Post niet gevonden." };
    await db.insert(schema.card).values({
      workspaceId: ws, type: "link", title: post.text.slice(0, 90), source: post.platform,
      body: { excerpt: `${post.authorName} (@${post.handle})`, discoverPostId: post.id, text: post.text },
    });
    revalidatePath("/discover"); revalidatePath("/library");
    return { ok: true, saved: true };
  } catch {
    return { ok: false, error: "Opslaan mislukt." };
  }
}

// ---------- creators & lists (Pro) ----------

type Res = { ok: true } | { ok: false; error: string };
const fail = (error: string): Res => ({ ok: false, error });
async function pro() { return (await getPlan()) === "pro" ? null : fail("Dit hoort bij het Pro-plan."); }

export async function toggleFollow(handle: string): Promise<Res> {
  const d = await pro(); if (d) return d;
  if (!/^[a-z0-9_]{1,40}$/i.test(handle)) return fail("Ongeldige creator.");
  const ws = await getWorkspaceId();
  const [exists] = await db.select().from(schema.discoverPost).where(eq(schema.discoverPost.handle, handle)).limit(1);
  if (!exists) return fail("Creator niet gevonden.");
  const [f] = await db.select().from(schema.creatorFollow).where(and(eq(schema.creatorFollow.workspaceId, ws), eq(schema.creatorFollow.handle, handle))).limit(1);
  if (f) await db.delete(schema.creatorFollow).where(and(eq(schema.creatorFollow.workspaceId, ws), eq(schema.creatorFollow.handle, handle)));
  else await db.insert(schema.creatorFollow).values({ workspaceId: ws, handle });
  revalidatePath("/discover");
  return { ok: true };
}

export async function createList(name: string): Promise<Res> {
  const d = await pro(); if (d) return d;
  const n = z.string().trim().min(1, "Geef de lijst een naam.").max(60, "Maximaal 60 tekens.").safeParse(name);
  if (!n.success) return fail(n.error.issues[0].message);
  await db.insert(schema.discoverList).values({ workspaceId: await getWorkspaceId(), name: n.data });
  revalidatePath("/discover");
  return { ok: true };
}

export async function deleteList(id: string): Promise<Res> {
  const d = await pro(); if (d) return d;
  if (!id_.safeParse(id).success) return fail("Ongeldige lijst.");
  await db.delete(schema.discoverList).where(and(eq(schema.discoverList.id, id), eq(schema.discoverList.workspaceId, await getWorkspaceId())));
  revalidatePath("/discover");
  return { ok: true };
}

export async function setInList(listId: string, postId: string, add: boolean): Promise<Res> {
  const d = await pro(); if (d) return d;
  if (!id_.safeParse(listId).success || !id_.safeParse(postId).success) return fail("Ongeldig verzoek.");
  const ws = await getWorkspaceId();
  const [l] = await db.select({ id: schema.discoverList.id }).from(schema.discoverList).where(and(eq(schema.discoverList.id, listId), eq(schema.discoverList.workspaceId, ws))).limit(1);
  if (!l) return fail("Lijst niet gevonden.");
  if (add) await db.insert(schema.discoverListItem).values({ listId, postId, workspaceId: ws }).onConflictDoNothing();
  else await db.delete(schema.discoverListItem).where(and(eq(schema.discoverListItem.listId, listId), eq(schema.discoverListItem.postId, postId)));
  revalidatePath("/discover");
  return { ok: true };
}
