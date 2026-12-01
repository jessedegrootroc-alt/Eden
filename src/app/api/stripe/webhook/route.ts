import { createHmac, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { markPaid } from "@/lib/orders";

function verify(raw: string, header: string | null, secret: string) {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]));
  const t = parts.t, v1 = parts.v1;
  if (!t || !v1 || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${raw}`).digest("hex");
  const a = Buffer.from(expected), b = Buffer.from(v1);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return Response.json({ error: "Webhook niet geconfigureerd." }, { status: 503 });
  const raw = await req.text();
  if (!verify(raw, req.headers.get("stripe-signature"), secret)) return Response.json({ error: "Ongeldige handtekening." }, { status: 400 });

  const event = JSON.parse(raw) as { type: string; data: { object: Record<string, any> } }; // eslint-disable-line @typescript-eslint/no-explicit-any
  const o = event.data.object;
  if (event.type === "checkout.session.completed") {
    if (o.mode === "subscription") {
      const wsId = o.metadata?.workspaceId;
      if (wsId) await db.update(schema.workspace).set({ plan: "pro", stripeCustomerId: o.customer ?? null }).where(eq(schema.workspace.id, wsId));
    } else {
      const orderId = o.metadata?.orderId;
      const email = o.customer_details?.email ?? o.customer_email;
      if (orderId && email) await markPaid(orderId, email, o.metadata?.name);
    }
  } else if (event.type === "customer.subscription.deleted" && o.customer) {
    await db.update(schema.workspace).set({ plan: "free" }).where(eq(schema.workspace.stripeCustomerId, o.customer));
  }
  return Response.json({ received: true });
}
