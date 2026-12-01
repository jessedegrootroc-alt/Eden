import { and, desc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { getWorkspace } from "./workspace";
import type { ProductRow } from "./store-consts";

export async function listProducts(): Promise<ProductRow[]> {
  const ws = await getWorkspace();
  const p = schema.product, o = schema.order;
  const rows = await db.select({
    id: p.id, title: p.title, slug: p.slug, description: p.description, priceCents: p.priceCents, status: p.status, deliveryUrl: p.deliveryUrl, tone: p.tone,
    sales: sql<number>`(select count(*)::int from ${o} where ${o.productId} = ${p.id} and ${o.status} = 'paid')`,
  }).from(p).where(eq(p.workspaceId, ws.id)).orderBy(desc(p.createdAt));
  return rows.map((r) => ({ ...r, status: r.status as ProductRow["status"], deliveryUrl: r.deliveryUrl ?? "" }));
}

export async function storeOverview() {
  const ws = await getWorkspace();
  const [stats] = await db.select({
    revenue: sql<number>`coalesce(sum(${schema.order.amountCents}) filter (where ${schema.order.status} = 'paid'), 0)::int`,
    orders: sql<number>`count(*) filter (where ${schema.order.status} = 'paid')::int`,
  }).from(schema.order).where(eq(schema.order.workspaceId, ws.id));
  const [prod] = await db.select({
    total: sql<number>`count(*)::int`, published: sql<number>`count(*) filter (where ${schema.product.status} = 'published')::int`,
  }).from(schema.product).where(eq(schema.product.workspaceId, ws.id));
  const [cust] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.customer).where(eq(schema.customer.workspaceId, ws.id));
  const recent = await db.select().from(schema.order).where(and(eq(schema.order.workspaceId, ws.id), eq(schema.order.status, "paid"))).orderBy(desc(schema.order.createdAt)).limit(5);
  return { handle: ws.handle, stats: { ...stats, products: prod.total, published: prod.published, customers: cust.n }, recent: recent.map((r) => ({ id: r.id, email: r.email, title: r.productTitle, amountCents: r.amountCents, createdAt: r.createdAt.toISOString() })) };
}

export async function listAudience() {
  const ws = await getWorkspace();
  const c = schema.customer, o = schema.order;
  const rows = await db.select({
    id: c.id, email: c.email, name: c.name, createdAt: c.createdAt,
    orders: sql<number>`(select count(*)::int from ${o} where ${o.customerId} = ${c.id} and ${o.status} = 'paid')`,
    spent: sql<number>`(select coalesce(sum(${o.amountCents}), 0)::int from ${o} where ${o.customerId} = ${c.id} and ${o.status} = 'paid')`,
  }).from(c).where(eq(c.workspaceId, ws.id)).orderBy(desc(c.createdAt));
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}

export async function getPublishedProduct(slug: string) {
  const [p] = await db.select().from(schema.product).where(and(eq(schema.product.slug, slug), eq(schema.product.status, "published"))).limit(1);
  return p ?? null;
}
