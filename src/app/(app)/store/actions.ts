"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getWorkspaceId } from "@/lib/workspace";
import { SLUG_RE } from "@/lib/store-consts";

type Res = { ok: true } | { ok: false; error: string };
const fail = (error: string): Res => ({ ok: false, error });

const productSchema = z.object({
  title: z.string().trim().min(2, "Geef je product een titel.").max(100),
  slug: z.string().trim().min(3, "De link moet minstens 3 tekens zijn.").max(60).regex(SLUG_RE, "Gebruik alleen kleine letters, cijfers en streepjes."),
  description: z.string().trim().max(3000).default(""),
  priceEuros: z.number().min(0, "De prijs kan niet negatief zijn.").max(10000, "Maximaal €10.000."),
  status: z.enum(["draft", "published"]),
  deliveryUrl: z.string().trim().max(2000).refine((v) => !v || /^https?:\/\//i.test(v), "Gebruik een link die begint met http(s)://"),
});

export async function saveProduct(id: string | null, raw: unknown): Promise<Res> {
  const r = productSchema.safeParse(raw);
  if (!r.success) return fail(r.error.issues[0].message);
  const { priceEuros, deliveryUrl, ...rest } = r.data;
  const priceCents = Math.round(priceEuros * 100);
  if (priceCents > 0 && priceCents < 50) return fail("Stripe vraagt minstens €0,50. Kies een gratis product (€0) of een hogere prijs.");
  if (rest.status === "published" && !deliveryUrl) return fail("Voeg een downloadlink toe voordat je publiceert.");
  const ws = await getWorkspaceId();
  const values = { ...rest, priceCents, deliveryUrl: deliveryUrl || null };
  try {
    if (id) {
      if (!z.uuid().safeParse(id).success) return fail("Product niet gevonden.");
      const [u] = await db.update(schema.product).set(values).where(and(eq(schema.product.id, id), eq(schema.product.workspaceId, ws))).returning({ id: schema.product.id });
      if (!u) return fail("Product niet gevonden.");
    } else await db.insert(schema.product).values({ workspaceId: ws, ...values });
  } catch (e) {
    if (String((e as { cause?: { code?: string } }).cause?.code ?? (e as { code?: string }).code) === "23505") return fail("Deze link is al in gebruik. Kies een andere.");
    return fail("Opslaan mislukt. Probeer het opnieuw.");
  }
  revalidatePath("/store", "layout");
  return { ok: true };
}

export async function deleteProduct(id: string) {
  if (!z.uuid().safeParse(id).success) return;
  await db.delete(schema.product).where(and(eq(schema.product.id, id), eq(schema.product.workspaceId, await getWorkspaceId())));
  revalidatePath("/store", "layout");
}
