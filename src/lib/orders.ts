import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";

/**
 * Marks an order paid and upserts the customer.
 * Deliberately NOT a server action: it must only be reachable from trusted server code
 * (the signed Stripe webhook, or the demo/free checkout path).
 */
export async function markPaid(orderId: string, email: string, name?: string | null) {
  const [o] = await db.select().from(schema.order).where(eq(schema.order.id, orderId)).limit(1);
  if (!o || o.status === "paid") return;
  const [c] = await db.insert(schema.customer).values({ workspaceId: o.workspaceId, email: email.toLowerCase(), name: name || null })
    .onConflictDoUpdate({ target: [schema.customer.workspaceId, schema.customer.email], set: { updatedAt: new Date(), ...(name ? { name } : {}) } }).returning();
  await db.update(schema.order).set({ status: "paid", customerId: c.id, email: email.toLowerCase() }).where(and(eq(schema.order.id, orderId), eq(schema.order.status, "pending")));
}
