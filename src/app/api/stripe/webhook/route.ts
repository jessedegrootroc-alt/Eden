import { createHmac, timingSafeEqual } from "node:crypto";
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

  const event = JSON.parse(raw) as { type: string; data: { object: { metadata?: { orderId?: string; name?: string }; customer_details?: { email?: string }; customer_email?: string } } };
  if (event.type === "checkout.session.completed") {
    const s = event.data.object;
    const orderId = s.metadata?.orderId;
    const email = s.customer_details?.email ?? s.customer_email;
    if (orderId && email) await markPaid(orderId, email, s.metadata?.name);
  }
  return Response.json({ received: true });
}
