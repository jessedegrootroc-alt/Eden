"use client";

import { useState, useTransition } from "react";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { eur, slugify, type ProductRow } from "@/lib/store-consts";
import { deleteProduct, saveProduct } from "@/app/(app)/store/actions";
import { EmptyState } from "@/components/brand/empty-state";

type Form = { id: string | null; title: string; slug: string; description: string; price: string; status: "draft" | "published"; deliveryUrl: string; slugTouched: boolean };
const blank: Form = { id: null, title: "", slug: "", description: "", price: "", status: "draft", deliveryUrl: "", slugTouched: false };
const field = "h-11 rounded-xl bg-surface-soft px-3 text-[15px] text-foreground outline-none ring-1 ring-border focus:ring-2 focus:ring-brand";

export function ProductsManager({ products }: { products: ProductRow[] }) {
  const [form, setForm] = useState<Form | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    const price = Number(form.price.replace(",", "."));
    if (form.price.trim() === "" || Number.isNaN(price)) { setError("Vul een prijs in (0 voor gratis)."); return; }
    start(async () => {
      const r = await saveProduct(form.id, { title: form.title, slug: form.slug, description: form.description, priceEuros: price, status: form.status, deliveryUrl: form.deliveryUrl });
      if (r.ok) { setForm(null); setError(null); } else setError(r.error);
    });
  }

  return (
    <div className="flex flex-col gap-5">
      {!form && <button onClick={() => { setForm(blank); setError(null); }} className="inline-flex h-11 items-center gap-2 self-start rounded-full bg-ink px-5 text-[14px] font-medium text-white"><Plus className="size-4" /> Nieuw product</button>}

      {form && (
        <form onSubmit={submit} aria-label="Product" className="flex flex-col gap-4 rounded-card bg-surface p-6">
          <label className="flex flex-col gap-1.5 text-[13px] text-text-muted">Titel
            <input value={form.title} maxLength={100} onChange={(e) => setForm({ ...form, title: e.target.value, slug: form.slugTouched ? form.slug : slugify(e.target.value) })} placeholder="30 dagen content-template" className={field} />
          </label>
          <label className="flex flex-col gap-1.5 text-[13px] text-text-muted">Link van de verkooppagina
            <span className="flex items-center gap-2"><span className="font-mono text-[13px]">/p/</span><input value={form.slug} maxLength={60} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value), slugTouched: true })} className={cn(field, "flex-1")} /></span>
          </label>
          <label className="flex flex-col gap-1.5 text-[13px] text-text-muted">Beschrijving
            <textarea value={form.description} rows={4} maxLength={3000} onChange={(e) => setForm({ ...form, description: e.target.value })} className="resize-none rounded-xl bg-surface-soft p-3 text-[15px] text-foreground outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
          </label>
          <div className="flex flex-wrap gap-4">
            <label className="flex flex-col gap-1.5 text-[13px] text-text-muted">Prijs in euro (0 = gratis)
              <input value={form.price} inputMode="decimal" onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="19" className={cn(field, "w-40")} />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px] text-text-muted">Status
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Form["status"] })} className={field}><option value="draft">Concept</option><option value="published">Gepubliceerd</option></select>
            </label>
          </div>
          <label className="flex flex-col gap-1.5 text-[13px] text-text-muted">Downloadlink (die klanten na betaling krijgen)
            <input value={form.deliveryUrl} inputMode="url" onChange={(e) => setForm({ ...form, deliveryUrl: e.target.value })} placeholder="https://" className={field} />
          </label>
          {error && <p role="alert" className="text-[13px] text-destructive">{error}</p>}
          <div className="flex gap-2">
            <button disabled={pending} className="h-10 rounded-full bg-ink px-5 text-[14px] text-white disabled:opacity-60">Opslaan</button>
            <button type="button" onClick={() => setForm(null)} className="h-10 rounded-full px-4 text-[14px] hover:bg-black/5">Annuleer</button>
          </div>
        </form>
      )}

      {products.length === 0 && !form ? (
        <EmptyState title="Nog geen producten" benefits={["Verkoop een ebook, template of cursus", "Elk product krijgt een eigen pagina", "Gratis producten verzamelen e-mailadressen"]} primary={{ label: "Maak je eerste product hierboven" }} />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {products.map((p) => (
            <li key={p.id} className="flex flex-col gap-3 rounded-card bg-surface p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0"><p className="truncate text-[17px] font-medium">{p.title}</p><p className="font-mono text-[12px] text-text-muted">/p/{p.slug}</p></div>
                <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-[12px]", p.status === "published" ? "bg-pastel-mint" : "bg-pastel-yellow")}>{p.status === "published" ? "Gepubliceerd" : "Concept"}</span>
              </div>
              <p className="text-[14px] text-text-muted">{p.priceCents === 0 ? "Gratis" : eur(p.priceCents)} · {p.sales} {p.sales === 1 ? "verkoop" : "verkopen"}</p>
              <div className="flex items-center gap-1">
                {p.status === "published" && <a href={`/p/${p.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-black/5 px-3 text-[13px] hover:bg-black/10"><ExternalLink className="size-3.5" /> Bekijk pagina</a>}
                <button aria-label={`Pas ${p.title} aan`} onClick={() => { setForm({ id: p.id, title: p.title, slug: p.slug, description: p.description, price: String(p.priceCents / 100).replace(".", ","), status: p.status, deliveryUrl: p.deliveryUrl, slugTouched: true }); setError(null); }} className="ml-auto grid size-9 place-items-center rounded-full hover:bg-black/5"><Pencil className="size-4" strokeWidth={1.5} /></button>
                <button aria-label={`Verwijder ${p.title}`} onClick={() => { if (confirm(`"${p.title}" verwijderen? Bestaande bestellingen blijven bewaard.`)) start(() => deleteProduct(p.id)); }} className="grid size-9 place-items-center rounded-full hover:bg-black/5"><Trash2 className="size-4" strokeWidth={1.5} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
