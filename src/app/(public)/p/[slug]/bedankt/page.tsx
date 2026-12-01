import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { PillButton } from "@/components/brand/pill-button";
import { Smiley } from "@/components/brand/smiley";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bedankt | Webjoy", robots: { index: false } };

export default async function ThanksPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ o?: string }> }) {
  const [{ slug }, { o }] = await Promise.all([params, searchParams]);
  if (!o || !z.uuid().safeParse(o).success) notFound();
  const [row] = await db.select({ order: schema.order, product: schema.product }).from(schema.order).leftJoin(schema.product, eq(schema.product.id, schema.order.productId)).where(eq(schema.order.id, o)).limit(1);
  if (!row || row.product?.slug !== slug) notFound();
  const paid = row.order.status === "paid";
  return (
    <section className="flex flex-col items-start gap-4 rounded-card bg-surface p-8 md:p-10">
      <Smiley tone="mint" className="size-14" />
      <h1 className="text-[36px] leading-tight">{paid ? "Bedankt voor je bestelling!" : "We verwerken je betaling"}</h1>
      {paid ? (
        <>
          <p className="text-text-muted">{row.order.productTitle} is van jou. Je download staat hieronder klaar.</p>
          {row.product?.deliveryUrl && <PillButton href={row.product.deliveryUrl} smiley>Download</PillButton>}
        </>
      ) : (
        <p className="text-text-muted">Je betaling is nog niet bevestigd. Ververs deze pagina over een paar seconden.</p>
      )}
    </section>
  );
}
