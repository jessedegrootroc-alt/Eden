import { and, desc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { getWorkspaceId } from "./workspace";
import { readArticle, type Article } from "./unfurl";

export type ReadableBlock = { tag: string; text: string };
export type Readable = {
  card: { id: string; title: string; url: string | null; source: string | null; author: string };
  blocks: ReadableBlock[];
  error: string | null;
};
export type HighlightRow = { id: string; text: string; createdAt: string };

type CardBody = { text?: string; excerpt?: string; author?: string; blocks?: ReadableBlock[] };

/** Turns the text we already have into reader blocks, so notes and documents are readable too. */
function blocksFromText(text: string): ReadableBlock[] {
  return text.split(/\n{2,}/).map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean).map((t) => ({ tag: "p", text: t }));
}

/**
 * The readable version of a card. For links the article text is fetched once and
 * cached on the card, so opening it again is instant.
 */
export async function getReadable(id: string): Promise<Readable | null> {
  const ws = await getWorkspaceId();
  const [c] = await db.select().from(schema.card).where(and(eq(schema.card.id, id), eq(schema.card.workspaceId, ws))).limit(1);
  if (!c) return null;

  const body = (c.body ?? {}) as CardBody;
  const card = { id: c.id, title: c.title, url: c.url, source: c.source, author: body.author ?? "" };

  if (body.blocks?.length) return { card, blocks: body.blocks, error: null };
  if (body.text?.trim()) return { card, blocks: blocksFromText(body.text), error: null };
  if (!c.url) return { card, blocks: [], error: "Deze kaart heeft geen tekst om te lezen." };

  let article: Article;
  try {
    article = await readArticle(new URL(c.url));
  } catch {
    return { card, blocks: [], error: "De tekst van deze pagina is niet op te halen. Sommige sites blokkeren dat; open hem dan in een tabblad." };
  }
  if (!article.blocks.length) {
    return { card, blocks: [], error: "Op deze pagina staat geen leesbare tekst. Bij video's zit de inhoud meestal niet in de pagina." };
  }

  const blocks = article.blocks.slice(0, 400);
  await db.update(schema.card).set({ body: { ...body, blocks }, updatedAt: new Date() }).where(eq(schema.card.id, c.id));
  return { card, blocks, error: null };
}

/** Highlights saved from this card, newest first. */
export async function listHighlightsFor(cardId: string): Promise<HighlightRow[]> {
  const ws = await getWorkspaceId();
  const rows = await db.select({ id: schema.card.id, body: schema.card.body, createdAt: schema.card.createdAt })
    .from(schema.card)
    .where(and(eq(schema.card.workspaceId, ws), eq(schema.card.isHighlight, true), sql`${schema.card.body}->>'sourceCardId' = ${cardId}`))
    .orderBy(desc(schema.card.createdAt));
  return rows.map((r) => ({ id: r.id, text: String((r.body as { text?: string }).text ?? ""), createdAt: r.createdAt.toISOString() }));
}
