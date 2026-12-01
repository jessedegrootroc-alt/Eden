"use server";

import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getWorkspaceId } from "@/lib/workspace";

const id = z.uuid();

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
