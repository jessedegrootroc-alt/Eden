"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Play, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { deleteRoutine, runRoutineNow, saveRoutine, toggleRoutine } from "@/app/(app)/chat/actions";
import { EmptyState } from "@/components/brand/empty-state";

type R = { id: string; name: string; prompt: string; frequency: string; timeOfDay: string; enabled: boolean; nextRunAt: string; lastRunAt: string | null; lastChatId: string | null };
const when = (iso: string) => new Date(iso).toLocaleString("nl-NL", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const FREQ: Record<string, string> = { daily: "Elke dag", weekly: "Elke week", monthly: "Elke maand" };
const blank = { name: "", prompt: "", frequency: "weekly", timeOfDay: "09:00" };

export function RoutinesList({ items }: { items: R[] }) {
  const router = useRouter();
  const [form, setForm] = useState<null | (typeof blank & { id: string | null })>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    start(async () => {
      const { id, ...data } = form;
      const r = await saveRoutine(id, data);
      if (r.ok) { setForm(null); setError(null); } else setError(r.error);
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="rounded-2xl bg-black/5 px-4 py-3 text-[14px] text-text-muted">Routines draaien vanzelf op het ingestelde moment, zolang de app draait. Het resultaat vind je als chat bij Recente chats.</p>
      {!form && <button onClick={() => { setForm({ ...blank, id: null }); setError(null); }} className="inline-flex h-11 items-center gap-2 self-start rounded-full bg-ink px-5 text-[14px] font-medium text-white"><Plus className="size-4" /> Nieuwe routine</button>}

      {form && (
        <form onSubmit={submit} className="flex flex-col gap-4 rounded-card bg-surface p-6">
          <label className="flex flex-col gap-1.5 text-[13px] text-text-muted">Naam
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={80} placeholder="Wekelijkse ideeën" className="h-11 rounded-xl bg-surface-soft px-3 text-[15px] text-foreground outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
          </label>
          <label className="flex flex-col gap-1.5 text-[13px] text-text-muted">Wat moet Joy doen?
            <textarea value={form.prompt} onChange={(e) => setForm({ ...form, prompt: e.target.value })} rows={3} maxLength={2000} placeholder="Geef me 5 postideeën op basis van wat ik deze week opsloeg." className="resize-none rounded-xl bg-surface-soft p-3 text-[15px] text-foreground outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
          </label>
          <div className="flex flex-wrap gap-4">
            <label className="flex flex-col gap-1.5 text-[13px] text-text-muted">Frequentie
              <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} className="h-11 rounded-xl bg-surface-soft px-3 text-[15px] text-foreground outline-none ring-1 ring-border">
                {Object.entries(FREQ).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-[13px] text-text-muted">Tijd
              <input type="time" value={form.timeOfDay} onChange={(e) => setForm({ ...form, timeOfDay: e.target.value })} className="h-11 rounded-xl bg-surface-soft px-3 text-[15px] text-foreground outline-none ring-1 ring-border" />
            </label>
          </div>
          {error && <p role="alert" className="text-[13px] text-destructive">{error}</p>}
          <div className="flex gap-2">
            <button disabled={pending} className="h-10 rounded-full bg-ink px-5 text-[14px] text-white disabled:opacity-60">Opslaan</button>
            <button type="button" onClick={() => setForm(null)} className="h-10 rounded-full px-4 text-[14px] hover:bg-black/5">Annuleer</button>
          </div>
        </form>
      )}

      {items.length === 0 && !form ? (
        <EmptyState title="Nog geen routines" benefits={["Laat Joy op vaste momenten iets voor je maken", "Bijvoorbeeld elke maandag postideeën", "Je kunt ze altijd pauzeren"]} primary={{ label: "Maak je eerste routine hierboven" }} />
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-surface p-4">
              <div className={cn("min-w-0 flex-1", !r.enabled && "opacity-50")}>
                <p className="text-[15px] font-medium">{r.name}</p>
                <p className="line-clamp-1 text-[13px] text-text-muted">{r.prompt}</p>
                <p className="mt-1 font-mono text-[12px] text-text-muted">{FREQ[r.frequency]} om {r.timeOfDay}{r.enabled && <> · volgende run: {when(r.nextRunAt)}</>}</p>
                {r.lastRunAt && r.lastChatId && <p className="mt-0.5 text-[12px] text-text-muted">Laatst gedraaid {when(r.lastRunAt)} · <Link href={`/chat/${r.lastChatId}`} className="underline underline-offset-4">bekijk resultaat</Link></p>}
              </div>
              <button role="switch" aria-checked={r.enabled} aria-label={`${r.name} ${r.enabled ? "pauzeren" : "inschakelen"}`} onClick={() => start(() => toggleRoutine(r.id, !r.enabled))}
                className={cn("relative h-6 w-11 rounded-full transition-colors", r.enabled ? "bg-brand" : "bg-black/20")}><span className={cn("absolute top-0.5 size-5 rounded-full bg-white transition-all", r.enabled ? "left-[22px]" : "left-0.5")} /></button>
              <button disabled={pending} onClick={() => start(async () => { const res = await runRoutineNow(r.id); if (res.ok) router.push(`/chat/${res.chatId}`); else setError(res.error); })} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-black/5 px-3 text-[13px] hover:bg-black/10 disabled:opacity-60"><Play className="size-3.5" /> Nu uitvoeren</button>
              <button aria-label={`Pas ${r.name} aan`} onClick={() => { setForm({ id: r.id, name: r.name, prompt: r.prompt, frequency: r.frequency, timeOfDay: r.timeOfDay }); setError(null); }} className="grid size-9 place-items-center rounded-full hover:bg-black/5"><Pencil className="size-4" strokeWidth={1.5} /></button>
              <button aria-label={`Verwijder ${r.name}`} onClick={() => { if (confirm(`Routine "${r.name}" verwijderen?`)) start(() => deleteRoutine(r.id)); }} className="grid size-9 place-items-center rounded-full hover:bg-black/5"><Trash2 className="size-4" strokeWidth={1.5} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
