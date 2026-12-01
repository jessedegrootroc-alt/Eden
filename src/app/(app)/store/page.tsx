import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { DotIcon } from "@/components/brand/dots";
import { PillButton } from "@/components/brand/pill-button";
import { RefreshButton } from "@/components/store/refresh-button";
import { storeOverview } from "@/lib/store";
import { eur } from "@/lib/store-consts";

export const dynamic = "force-dynamic";

const STEPS = [
  { n: "1", title: "Maak een product", body: "Een ebook, template of cursus. Titel, prijs en downloadlink.", tone: "bg-pastel-blue", pattern: "grid" as const },
  { n: "2", title: "Deel je pagina", body: "Elk product krijgt een eigen verkooppagina om te delen.", tone: "bg-pastel-pink", pattern: "funnel" as const },
  { n: "3", title: "Word betaald", body: "Klanten rekenen af en krijgen direct hun download.", tone: "bg-pastel-mint", pattern: "stairs" as const },
];

export default async function StorePage() {
  const { handle, stats, recent } = await storeOverview();
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between gap-3">
        <TwoToneHeading lead="Jouw" tail="Store." />
        <RefreshButton />
      </div>

      {!handle && (
        <p role="note" className="flex items-center gap-3 rounded-2xl bg-pastel-yellow/60 px-4 py-3 text-[14px]">
          <Info className="size-4 shrink-0" />
          <span className="flex-1">Claim je handle in Instellingen om je winkel een eigen naam te geven.</span>
          <Link href="/settings" className="font-medium underline underline-offset-4">Naar Instellingen</Link>
        </p>
      )}

      <section aria-label="Aan de slag met je Store" className="flex flex-col gap-6 rounded-card bg-surface p-6 md:p-8">
        <div className="flex flex-col gap-2">
          <h2 className="max-w-xl text-[32px] leading-[1.1]">Maak van wat je weet <span className="text-text-muted/70">een product.</span></h2>
          <p className="max-w-lg text-[15px] text-text-muted">Je hebt al een publiek en kennis. Met een eigen product verdien je eraan, zonder tussenpersoon.</p>
        </div>
        <ol className="grid gap-3 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.n} className={`relative flex flex-col gap-2 rounded-card p-5 ${s.tone}`}>
              <DotIcon pattern={s.pattern} className="size-6 text-brand" />
              <p className="eyebrow">Stap {s.n}</p>
              <p className="text-[17px] font-medium">{s.title}</p>
              <p className="text-[13px] text-foreground/70">{s.body}</p>
              {i < 2 && <ArrowRight aria-hidden className="absolute -right-3.5 top-1/2 z-10 hidden size-7 rounded-full bg-surface p-1.5 md:block" />}
            </li>
          ))}
        </ol>
        <div><PillButton href="/store/products" smiley>{stats.products ? "Beheer je producten" : "Maak je eerste product"}</PillButton></div>
      </section>

      <section aria-label="Cijfers" className="grid gap-x-8 gap-y-6 sm:grid-cols-3">
        {[[eur(stats.revenue), "omzet"], [String(stats.orders), "bestellingen"], [String(stats.customers), "klanten"]].map(([n, c], i) => (
          <div key={c} className={i ? "sm:border-l sm:border-border sm:pl-8" : ""}>
            <p className="flex items-center gap-3 text-[40px] leading-none tracking-tight"><ArrowRight aria-hidden className="size-4 text-brand" />{n}</p>
            <p className="mt-1 pl-7 text-[14px] text-text-muted">{c}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="recent-orders">
        <h2 id="recent-orders" className="eyebrow mb-3">Recente bestellingen</h2>
        {recent.length === 0 ? (
          <p className="rounded-card border border-dashed border-foreground/15 p-6 text-[14px] text-text-muted">Nog geen bestellingen. Zodra iemand iets koopt, zie je dat hier.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {recent.map((o) => (
              <li key={o.id} className="flex items-center gap-3 rounded-2xl bg-surface px-4 py-3 text-[14px]">
                <span className="min-w-0 flex-1 truncate">{o.title}</span><span className="hidden truncate text-text-muted sm:block">{o.email}</span><span className="font-mono">{eur(o.amountCents)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
