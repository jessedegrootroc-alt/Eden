import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BuyForm } from "@/components/store/buy-form";
import { DotIcon } from "@/components/brand/dots";
import { getPublishedProduct } from "@/lib/store";
import { eur } from "@/lib/store-consts";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getPublishedProduct((await params).slug);
  return p ? { title: `${p.title} | Webjoy`, description: p.description.slice(0, 150) } : { title: "Niet gevonden | Webjoy" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPublishedProduct((await params).slug);
  if (!p) notFound();
  const free = p.priceCents === 0;
  return (
    <article className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 rounded-card bg-pastel-blue p-8 md:p-12">
        <DotIcon pattern="grid" className="size-8 text-brand" />
        <h1 className="text-[40px] leading-[1.05] md:text-[56px]">{p.title}</h1>
        <p className="font-mono text-[14px]">{free ? "Gratis" : eur(p.priceCents)}</p>
      </div>
      {p.description && <p className="whitespace-pre-wrap text-[17px] leading-relaxed">{p.description}</p>}
      <section className="rounded-card bg-surface p-6 md:p-8">
        <h2 className="mb-4 text-[22px]">{free ? "Download gratis" : "Bestel nu"}</h2>
        <BuyForm slug={p.slug} free={free} label={free ? "Download" : `Koop voor ${eur(p.priceCents)}`} />
      </section>
    </article>
  );
}
