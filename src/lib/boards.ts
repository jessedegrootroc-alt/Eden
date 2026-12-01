import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { getWorkspaceId } from "./workspace";

export type BoardCard = { id: string; columnId: string | null; type: string; title: string; text: string; url: string; createdAt: string };
export type BoardData = {
  board: { id: string; name: string; note: string };
  columns: { id: string; name: string }[];
  cards: BoardCard[];
};

export async function listBoards() {
  const ws = await getWorkspaceId();
  return db.select({ id: schema.board.id, name: schema.board.name }).from(schema.board).where(eq(schema.board.workspaceId, ws)).orderBy(asc(schema.board.createdAt));
}

export async function getBoard(id: string): Promise<BoardData | null> {
  const ws = await getWorkspaceId();
  const [b] = await db.select().from(schema.board).where(eq(schema.board.id, id)).limit(1);
  if (!b || b.workspaceId !== ws) return null;
  const columns = await db.select().from(schema.boardColumn).where(eq(schema.boardColumn.boardId, id)).orderBy(asc(schema.boardColumn.position));
  const cards = await db.select().from(schema.card).where(eq(schema.card.boardId, id)).orderBy(asc(schema.card.position), asc(schema.card.createdAt));
  return {
    board: { id: b.id, name: b.name, note: b.note ?? "" },
    columns: columns.map((c) => ({ id: c.id, name: c.name })),
    cards: cards.map((c) => ({
      id: c.id, columnId: c.columnId, type: c.type, title: c.title,
      text: String((c.body as { text?: string }).text ?? ""), url: c.url ?? "", createdAt: c.createdAt.toISOString(),
    })),
  };
}
