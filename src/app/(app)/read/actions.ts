"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getWorkspaceId } from "@/lib/workspace";
import { autoTags } from "@/lib/tagging";

const uuid = z.uuid();
const textSchema = z.string().trim().min(3, "Selecteer wat meer tekst.").max(4000, "Deze selectie is te lang.");

export type HighlightResult = { ok: true; id: string; text: string } | { ok: false; error: string };

/** Saves a selected passage as a highlight card that points back at its source. */
export async function addHighlight(cardId: string, raw: string): Promise<HighlightResult> {
  if (!uuid.safeParse(cardId).success) return { ok: false, error: "Onbekende bron." };
  const parsed = textSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const text = parsed.data.replace(/\s+/g, " ");

  try {
    const ws = await getWorkspaceId();
    const [source] = await db.select({ id: schema.card.id, title: schema.card.title, url: schema.card.url, source: schema.card.source })
      .from(schema.card).where(and(eq(schema.card.id, cardId), eq(schema.card.workspaceId, ws))).limit(1);
    if (!source) return { ok: false, error: "Deze bron bestaat niet meer." };

    const [h] = await db.insert(schema.card).values({
      workspaceId: ws,
      type: "note",
      isHighlight: true,
      title: text.slice(0, 120),
      url: source.url,
      source: source.source,
      body: { text, sourceCardId: source.id, sourceTitle: source.title, sourceUrl: source.url ?? "" },
    }).returning();

    for (const name of autoTags(`${text} ${source.title}`)) {
      const [t] = await db.select().from(schema.tag).where(and(eq(schema.tag.name, name), eq(schema.tag.workspaceId, ws))).limit(1);
      const id = t?.id ?? (await db.insert(schema.tag).values({ workspaceId: ws, name }).returning())[0].id;
      await db.insert(schema.cardTag).values({ cardId: h.id, tagId: id, workspaceId: ws }).onConflictDoNothing();
    }

    revalidatePath("/library");
    revalidatePath(`/read/${cardId}`);
    return { ok: true, id: h.id, text };
  } catch {
    return { ok: false, error: "Bewaren is niet gelukt. Probeer het zo opnieuw." };
  }
}

export async function deleteHighlight(id: string): Promise<void> {
  if (!uuid.safeParse(id).success) return;
  const ws = await getWorkspaceId();
  await db.delete(schema.card).where(and(eq(schema.card.id, id), eq(schema.card.workspaceId, ws), eq(schema.card.isHighlight, true)));
  revalidatePath("/library");
}

/** Puts a highlight on a board, so it can go straight into what you are writing. */
export async function highlightToBoard(highlightId: string, boardId: string): Promise<{ ok: boolean; error?: string }> {
  if (!uuid.safeParse(highlightId).success || !uuid.safeParse(boardId).success) return { ok: false, error: "Ongeldig verzoek." };
  const ws = await getWorkspaceId();
  const [b] = await db.select({ id: schema.board.id }).from(schema.board)
    .where(and(eq(schema.board.id, boardId), eq(schema.board.workspaceId, ws))).limit(1);
  if (!b) return { ok: false, error: "Dit board bestaat niet." };
  const [col] = await db.select({ id: schema.boardColumn.id }).from(schema.boardColumn)
    .where(eq(schema.boardColumn.boardId, boardId)).orderBy(schema.boardColumn.position).limit(1);
  await db.update(schema.card).set({ boardId, columnId: col?.id ?? null })
    .where(and(eq(schema.card.id, highlightId), eq(schema.card.workspaceId, ws)));
  revalidatePath(`/boards/${boardId}`);
  return { ok: true };
}
