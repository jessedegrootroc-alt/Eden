import { and, desc, eq, gte, ne } from "drizzle-orm";
import { db, schema } from "@/db";
import { getWorkspaceId } from "./workspace";

export type UpdateItem = { id: string; at: string; kind: string; title: string; detail: string; href: string };

/** Activity feed built from real data: what happened in your workspace lately. */
export async function listUpdates(): Promise<UpdateItem[]> {
  const ws = await getWorkspaceId();
  const since = new Date(Date.now() - 30 * 86_400_000);
  const [cards, orders, posts, chats, products] = await Promise.all([
    db.select().from(schema.card).where(and(eq(schema.card.workspaceId, ws), gte(schema.card.createdAt, since))).orderBy(desc(schema.card.createdAt)).limit(15),
    db.select().from(schema.order).where(and(eq(schema.order.workspaceId, ws), eq(schema.order.status, "paid"), gte(schema.order.createdAt, since))).orderBy(desc(schema.order.createdAt)).limit(10),
    db.select().from(schema.scheduledPost).where(and(eq(schema.scheduledPost.workspaceId, ws), ne(schema.scheduledPost.status, "draft"), gte(schema.scheduledPost.updatedAt, since))).orderBy(desc(schema.scheduledPost.updatedAt)).limit(10),
    db.select().from(schema.chat).where(and(eq(schema.chat.workspaceId, ws), gte(schema.chat.createdAt, since))).orderBy(desc(schema.chat.createdAt)).limit(10),
    db.select().from(schema.product).where(and(eq(schema.product.workspaceId, ws), eq(schema.product.status, "published"), gte(schema.product.updatedAt, since))).orderBy(desc(schema.product.updatedAt)).limit(5),
  ]);
  const items: UpdateItem[] = [
    ...cards.map((c) => ({ id: `c${c.id}`, at: c.createdAt.toISOString(), kind: "Bibliotheek", title: c.title, detail: c.isHighlight ? "Highlight bewaard" : "Kaart toegevoegd", href: c.boardId ? `/boards/${c.boardId}` : "/library" })),
    ...orders.map((o) => ({ id: `o${o.id}`, at: o.createdAt.toISOString(), kind: "Store", title: o.productTitle, detail: `Bestelling van ${o.email}`, href: "/store" })),
    ...posts.map((p) => ({ id: `p${p.id}`, at: p.updatedAt.toISOString(), kind: "Publiceren", title: p.body.slice(0, 80), detail: p.status === "due" ? "Klaar om te posten" : p.status === "published" ? "Gemarkeerd als gepost" : "Ingepland", href: "/publish" })),
    ...chats.map((c) => ({ id: `h${c.id}`, at: c.createdAt.toISOString(), kind: "Joy", title: c.title, detail: "Chat gestart", href: `/chat/${c.id}` })),
    ...products.map((p) => ({ id: `r${p.id}`, at: p.updatedAt.toISOString(), kind: "Store", title: p.title, detail: "Product gepubliceerd", href: "/store/products" })),
  ];
  return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 30);
}
