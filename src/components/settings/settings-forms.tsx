"use client";

import { useState, useTransition } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { openBillingPortal, setPlanDemo, startProCheckout, updatePrefs, updateWorkspace } from "@/app/(app)/settings/actions";

const field = "h-11 rounded-xl bg-surface-soft px-3 text-[15px] text-foreground outline-none ring-1 ring-border focus:ring-2 focus:ring-brand";
type Prefs = { notifyOrders: boolean; notifyWeekly: boolean; notifyNews: boolean };

function Card({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-5 rounded-card bg-surface p-6 md:p-7">
      <div><h2 className="text-[20px]">{title}</h2>{desc && <p className="mt-1 text-[14px] text-text-muted">{desc}</p>}</div>
      {children}
    </section>
  );
}

export function WorkspaceForm({ name: n, handle: h }: { name: string; handle: string }) {
  const [name, setName] = useState(n);
  const [handle, setHandle] = useState(h);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  return (
    <Card title="Workspace" desc="Zo heet je ruimte, en zo kunnen anderen je Store herkennen.">
      <form onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await updateWorkspace({ name, handle }); setMsg(r.ok ? { ok: true, text: "Opgeslagen." } : { ok: false, text: r.error }); }); }} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-[13px] text-text-muted">Naam
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-[13px] text-text-muted">Handle (optioneel)
          <span className="flex items-center gap-2"><span className="font-mono text-[14px]">@</span><input value={handle} onChange={(e) => setHandle(e.target.value.toLowerCase())} maxLength={30} placeholder="jouwnaam" className={cn(field, "flex-1")} /></span>
          <span className="text-[12px]">Kleine letters, cijfers en streepjes. Leeg laten mag.</span>
        </label>
        {msg && <p role={msg.ok ? "status" : "alert"} className={cn("flex items-center gap-1.5 text-[13px]", msg.ok ? "text-text-muted" : "text-destructive")}>{msg.ok && <Check className="size-4 text-brand" />}{msg.text}</p>}
        <button disabled={pending} className="h-10 self-start rounded-full bg-ink px-5 text-[14px] font-medium text-white disabled:opacity-60">Opslaan</button>
      </form>
    </Card>
  );
}

export function PrefsForm({ prefs }: { prefs: Prefs }) {
  const [p, setP] = useState(prefs);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const rows: [keyof Prefs, string, string][] = [
    ["notifyOrders", "Bij een nieuwe bestelling", "Een mail zodra iemand iets koopt."],
    ["notifyWeekly", "Wekelijkse samenvatting", "Je cijfers en ideeën op maandagochtend."],
    ["notifyNews", "Nieuws over Webjoy", "Nieuwe functies, niet vaker dan eens per maand."],
  ];
  function toggle(k: keyof Prefs) {
    const next = { ...p, [k]: !p[k] };
    setP(next);
    start(async () => { const r = await updatePrefs(next); if (!r.ok) { setP(p); setMsg(r.error); } else setMsg("Opgeslagen."); });
  }
  return (
    <Card title="Meldingen" desc="Mails worden nog niet verstuurd; je voorkeuren worden alvast bewaard.">
      <ul className="flex flex-col divide-y divide-border">
        {rows.map(([k, label, hint]) => (
          <li key={k} className="flex items-center gap-4 py-3">
            <div className="flex-1"><p className="text-[15px]">{label}</p><p className="text-[13px] text-text-muted">{hint}</p></div>
            <button role="switch" aria-checked={p[k]} aria-label={label} disabled={pending} onClick={() => toggle(k)} className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", p[k] ? "bg-brand" : "bg-black/20")}>
              <span className={cn("absolute top-0.5 size-5 rounded-full bg-white transition-all", p[k] ? "left-[22px]" : "left-0.5")} />
            </button>
          </li>
        ))}
      </ul>
      <p role="status" className="text-[13px] text-text-muted">{msg}</p>
    </Card>
  );
}

const PLANS = [
  { key: "free", name: "Gratis", price: "€0", items: ["Bibliotheek en Ontdek", "Boards en Joy", "Store met producten"] },
  { key: "pro", name: "Pro", price: "€19 per maand", items: ["Alles van Gratis", "Publiceren naar 6 platforms", "Creators en Lijsten in Ontdek", "Strategie opslaan"] },
] as const;

export function PlanCard({ plan, canDemo, canStripe, hasCustomer }: { plan: "free" | "pro"; canDemo: boolean; canStripe: boolean; hasCustomer: boolean }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <Card title="Plan en facturatie" desc="Je huidige plan staat gemarkeerd.">
      <div className="grid gap-3 sm:grid-cols-2">
        {PLANS.map((p) => (
          <div key={p.key} className={cn("flex flex-col gap-3 rounded-2xl p-5 ring-1", plan === p.key ? "bg-pastel-peach/40 ring-brand" : "bg-surface-soft ring-border")}>
            <div className="flex items-center justify-between"><p className="text-[17px] font-medium">{p.name}</p>{plan === p.key && <span className="rounded-full bg-brand px-2.5 py-0.5 text-[12px] text-white">Huidig plan</span>}</div>
            <p className="font-mono text-[13px] text-text-muted">{p.price}</p>
            <ul className="flex flex-col gap-1.5 text-[14px]">{p.items.map((i) => <li key={i} className="flex items-center gap-2"><Check className="size-4 text-brand" />{i}</li>)}</ul>
          </div>
        ))}
      </div>
      {canStripe && plan === "free" && (
        <button disabled={pending} onClick={() => start(async () => { const r = await startProCheckout(); if (r && !r.ok) setMsg(r.error); })} className="h-11 self-start rounded-full bg-ink px-6 text-[14px] font-medium text-white disabled:opacity-60">Upgrade naar Pro (testmodus)</button>
      )}
      {canStripe && plan === "pro" && hasCustomer && (
        <button disabled={pending} onClick={() => start(async () => { const r = await openBillingPortal(); if (r && !r.ok) setMsg(r.error); })} className="h-11 self-start rounded-full bg-surface-soft px-6 text-[14px] ring-1 ring-border hover:bg-white disabled:opacity-60">Beheer abonnement</button>
      )}
      {!canStripe && !canDemo && <p className="rounded-2xl bg-black/5 p-4 text-[14px] text-text-muted">Upgraden is nog niet beschikbaar: Stripe is niet gekoppeld.</p>}
      {!canStripe && canDemo && <p className="rounded-2xl bg-black/5 p-4 text-[14px] text-text-muted">Echt upgraden werkt zodra je STRIPE_SECRET_KEY (sk_test_…) instelt. Tot die tijd kun je hieronder de demo-schakelaar gebruiken.</p>}
      {canDemo && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-pastel-yellow/50 p-4 text-[14px]">
          <span className="flex-1">Demo (alleen in development): wissel van plan zonder te betalen.</span>
          <button disabled={pending} onClick={() => start(async () => { const next = plan === "pro" ? "free" : "pro"; const r = await setPlanDemo(next); setMsg(r.ok ? `Plan is nu ${next === "pro" ? "Pro" : "Gratis"}.` : r.error); })} className="h-10 rounded-full bg-ink px-5 text-[14px] text-white disabled:opacity-60">
            {plan === "pro" ? "Terug naar Gratis" : "Probeer Pro (demo)"}
          </button>
        </div>
      )}
      <p role="status" className="text-[13px] text-text-muted">{msg}</p>
    </Card>
  );
}
