"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, max } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getUser, getWorkspaceId } from "@/lib/workspace";
import { TEMPLATES } from "@/lib/board-consts";
import type { BoardCard } from "@/lib/boards";

const uuid = z.uuid();
const name = z.string().trim().min(1, "Geef een naam op.").max(80, "Maximaal 80 tekens.");
const cardTypeSchema = z.enum(["note", "doc", "table", "link", "image", "pdf"]);

export type FormState = { error?: string } | null;

export async function createBoard(_prev: FormState, fd: FormData): Promise<FormState> {
  const n = name.safeParse(fd.get("name"));
  if (!n.success) return { error: n.error.issues[0].message };
  const tpl = TEMPLATES[String(fd.get("template") ?? "")] ?? TEMPLATES["Leeg board"];
  const ws = await getWorkspaceId();
  const [b] = await db.insert(schema.board).values({ workspaceId: ws, name: n.data, note: tpl.note }).returning();
  await db.insert(schema.boardColumn).values(tpl.columns.map((c, i) => ({ workspaceId: ws, boardId: b.id, name: c, position: i })));
  revalidatePath("/", "layout");
  redirect(`/boards/${b.id}`);
}

async function ownsBoard(id: string) {
  if (!uuid.safeParse(id).success) return null;
  const ws = await getWorkspaceId();
  const [b] = await db.select({ id: schema.board.id }).from(schema.board).where(and(eq(schema.board.id, id), eq(schema.board.workspaceId, ws))).limit(1);
  return b ? ws : null;
}

export async function renameBoard(id: string, value: string) {
  const n = name.safeParse(value);
  if (!n.success || !(await ownsBoard(id))) return { ok: false as const, error: n.success ? "Niet gevonden." : n.error.issues[0].message };
  await db.update(schema.board).set({ name: n.data }).where(eq(schema.board.id, id));
  revalidatePath("/", "layout");
  return { ok: true as const };
}

export async function updateBoardNote(id: string, note: string) {
  if (!(await ownsBoard(id))) return;
  await db.update(schema.board).set({ note: note.slice(0, 2000) }).where(eq(schema.board.id, id));
}

export async function deleteBoard(id: string) {
  if (!(await ownsBoard(id))) return;
  await db.delete(schema.board).where(eq(schema.board.id, id));
  revalidatePath("/", "layout");
  redirect("/home");
}

export async function addColumn(boardId: string, value: string) {
  const n = name.safeParse(value);
  const ws = await ownsBoard(boardId);
  if (!n.success || !ws) return null;
  const [m] = await db.select({ v: max(schema.boardColumn.position) }).from(schema.boardColumn).where(eq(schema.boardColumn.boardId, boardId));
  const [c] = await db.insert(schema.boardColumn).values({ workspaceId: ws, boardId, name: n.data, position: (m?.v ?? -1) + 1 }).returning();
  return { id: c.id, name: c.name };
}

export async function addCard(boardId: string, columnId: string, type: string, title: string): Promise<BoardCard | null> {
  const t = cardTypeSchema.safeParse(type);
  const n = z.string().trim().min(1).max(200).safeParse(title);
  const ws = await ownsBoard(boardId);
  if (!t.success || !n.success || !ws || !uuid.safeParse(columnId).success) return null;
  const [col] = await db.select({ id: schema.boardColumn.id }).from(schema.boardColumn).where(and(eq(schema.boardColumn.id, columnId), eq(schema.boardColumn.boardId, boardId))).limit(1);
  if (!col) return null;
  const [m] = await db.select({ v: max(schema.card.position) }).from(schema.card).where(eq(schema.card.columnId, columnId));
  const [c] = await db.insert(schema.card).values({ workspaceId: ws, boardId, columnId, type: t.data, title: n.data, position: (m?.v ?? -1) + 1 }).returning();
  revalidatePath("/library");
  return { id: c.id, columnId, type: c.type, title: c.title, text: "", url: "", createdAt: c.createdAt.toISOString() };
}

export async function updateCard(id: string, patch: { title: string; text: string; url: string }) {
  const title = z.string().trim().min(1).max(200).safeParse(patch.title);
  if (!uuid.safeParse(id).success || !title.success) return { ok: false as const, error: "Titel is verplicht." };
  const ws = await getWorkspaceId();
  await db.update(schema.card).set({ title: title.data, body: { text: patch.text.slice(0, 20000) }, url: patch.url.trim().slice(0, 2000) || null })
    .where(and(eq(schema.card.id, id), eq(schema.card.workspaceId, ws)));
  revalidatePath("/library");
  return { ok: true as const };
}

export async function deleteCard(id: string) {
  if (!uuid.safeParse(id).success) return;
  const ws = await getWorkspaceId();
  await db.delete(schema.card).where(and(eq(schema.card.id, id), eq(schema.card.workspaceId, ws)));
  revalidatePath("/library");
}

/** Persist a column's card order (also used when a card moved into this column). */
export async function setColumnOrder(columnId: string, orderedIds: string[]) {
  if (!uuid.safeParse(columnId).success || orderedIds.some((i) => !uuid.safeParse(i).success)) return { ok: false };
  const ws = await getWorkspaceId();
  const [col] = await db.select({ id: schema.boardColumn.id }).from(schema.boardColumn).where(and(eq(schema.boardColumn.id, columnId), eq(schema.boardColumn.workspaceId, ws))).limit(1);
  if (!col) return { ok: false };
  await db.transaction(async (tx) => {
    for (const [i, id] of orderedIds.entries()) {
      await tx.update(schema.card).set({ columnId, position: i }).where(and(eq(schema.card.id, id), eq(schema.card.workspaceId, ws)));
    }
  });
  return { ok: true };
}

const commentBody = z.string().trim().min(1, "Schrijf eerst een reactie.").max(1000, "Maximaal 1000 tekens.");

export type CommentRow = { id: string; author: string; body: string; createdAt: string };

async function ownsCard(id: string) {
  if (!uuid.safeParse(id).success) return null;
  const ws = await getWorkspaceId();
  const [c] = await db.select({ id: schema.card.id }).from(schema.card).where(and(eq(schema.card.id, id), eq(schema.card.workspaceId, ws))).limit(1);
  return c ? ws : null;
}

export async function listComments(cardId: string): Promise<CommentRow[]> {
  if (!(await ownsCard(cardId))) return [];
  const rows = await db.select().from(schema.cardComment).where(eq(schema.cardComment.cardId, cardId)).orderBy(schema.cardComment.createdAt);
  return rows.map((r) => ({ id: r.id, author: r.author, body: r.body, createdAt: r.createdAt.toISOString() }));
}

export async function addComment(cardId: string, value: string): Promise<{ ok: true; comment: CommentRow } | { ok: false; error: string }> {
  const b = commentBody.safeParse(value);
  const ws = await ownsCard(cardId);
  if (!b.success || !ws) return { ok: false, error: b.success ? "Kaart niet gevonden." : b.error.issues[0].message };
  const user = await getUser();
  const author = (user?.user_metadata?.name as string | undefined) || (user?.email ?? "Jij").split("@")[0];
  const [c] = await db.insert(schema.cardComment).values({ workspaceId: ws, cardId, author, body: b.data }).returning();
  return { ok: true, comment: { id: c.id, author: c.author, body: c.body, createdAt: c.createdAt.toISOString() } };
}

export async function deleteComment(id: string) {
  if (!uuid.safeParse(id).success) return;
  await db.delete(schema.cardComment).where(and(eq(schema.cardComment.id, id), eq(schema.cardComment.workspaceId, await getWorkspaceId())));
}
