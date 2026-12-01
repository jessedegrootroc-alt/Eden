"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getPublishedProduct } from "@/lib/store";
import { markPaid } from "@/lib/orders";

export type BuyState = { error?: string } | null;

const form = z.object({
  slug: z.string().min(1),
  email: z.email("Vul een geldig e-mailadres in."),
  name: z.string().trim().max(80).optional(),
});

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function buy(_prev: BuyState, fd: FormData): Promise<BuyState> {
  const r = form.safeParse({ slug: fd.get("slug"), email: String(fd.get("email") ?? "").trim(), name: String(fd.get("name") ?? "") || undefined });
  if (!r.success) return { error: r.error.issues[0].message };
  const product = await getPublishedProduct(r.data.slug);
  if (!product) return { error: "Dit product is niet (meer) beschikbaar." };

  const email = r.data.email.toLowerCase();
  const key = process.env.STRIPE_SECRET_KEY ?? "";
  const free = product.priceCents === 0;
  const useStripe = !free && key.length > 0;

  // Test mode only: refuse anything that is not a Stripe test key.
  if (useStripe && !key.startsWith("sk_test_")) return { error: "Alleen Stripe-testsleutels (sk_test_…) zijn toegestaan in deze app." };
  if (!free && !useStripe && process.env.NODE_ENV === "production") return { error: "Betalingen zijn nog niet gekoppeld." };

  const [order] = await db.insert(schema.order).values({
    workspaceId: product.workspaceId, productId: product.id, email, productTitle: product.title,
    amountCents: product.priceCents, provider: free ? "free" : useStripe ? "stripe" : "demo",
  }).returning();
  const base = await origin();
  const done = `${base}/p/${product.slug}/bedankt?o=${order.id}`;

  if (!useStripe) {
    await markPaid(order.id, email, r.data.name);
    redirect(done);
  }

  const body = new URLSearchParams({
    mode: "payment", success_url: done, cancel_url: `${base}/p/${product.slug}`, customer_email: email,
    "line_items[0][quantity]": "1", "line_items[0][price_data][currency]": product.currency,
    "line_items[0][price_data][unit_amount]": String(product.priceCents), "line_items[0][price_data][product_data][name]": product.title,
    "metadata[orderId]": order.id, "metadata[name]": r.data.name ?? "",
  });
  let url: string | undefined;
  try {
    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" }, body, signal: AbortSignal.timeout(15000),
    });
    const data = await res.json();
    if (!res.ok || !data.url) throw new Error(data?.error?.message ?? "stripe");
    await db.update(schema.order).set({ stripeSessionId: data.id }).where(eq(schema.order.id, order.id));
    url = data.url;
  } catch {
    await db.update(schema.order).set({ status: "failed" }).where(eq(schema.order.id, order.id));
    return { error: "Afrekenen starten is niet gelukt. Probeer het zo opnieuw." };
  }
  redirect(url!);
}
