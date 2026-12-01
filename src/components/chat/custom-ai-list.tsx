"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Bot, Pencil, Plus, Trash2 } from "lucide-react";
import { deleteCustomAi, saveCustomAi } from "@/app/(app)/chat/actions";
import { EmptyState } from "@/components/brand/empty-state";

type A = { id: string; name: string; description: string; systemPrompt: string };
const blank = { name: "", description: "", systemPrompt: "" };

export function CustomAiList({ items }: { items: A[] }) {
  const [form, setForm] = useState<null | (typeof blank & { id: string | null })>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    start(async () => { const { id, ...d } = form; const r = await saveCustomAi(id, d); if (r.ok) { setForm(null); setError(null); } else setError(r.error); });
  }

  return (
    <div className="flex flex-col gap-5">
      {!form && <button onClick={() => { setForm({ ...blank, id: null }); setError(null); }} className="inline-flex h-11 items-center gap-2 self-start rounded-full bg-ink px-5 text-[14px] font-medium text-white"><Plus className="size-4" /> Nieuwe AI</button>}
      {form && (
        <form onSubmit={submit} className="flex flex-col gap-4 rounded-card bg-surface p-6">
          <label className="flex flex-col gap-1.5 text-[13px] text-text-muted">Naam
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={60} placeholder="Hook-coach" className="h-11 rounded-xl bg-surface-soft px-3 text-[15px] text-foreground outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
          </label>
          <label className="flex flex-col gap-1.5 text-[13px] text-text-muted">Korte omschrijving (optioneel)
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={200} className="h-11 rounded-xl bg-surface-soft px-3 text-[15px] text-foreground outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
          </label>
          <label className="flex flex-col gap-1.5 text-[13px] text-text-muted">Instructie
            <textarea value={form.systemPrompt} onChange={(e) => setForm({ ...form, systemPrompt: e.target.value })} rows={5} maxLength={4000} placeholder="Je bent een strenge maar vriendelijke coach die hooks scherper maakt. Geef altijd drie varianten." className="resize-none rounded-xl bg-surface-soft p-3 text-[15px] text-foreground outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
          </label>
          {error && <p role="alert" className="text-[13px] text-destructive">{error}</p>}
          <div className="flex gap-2">
            <button disabled={pending} className="h-10 rounded-full bg-ink px-5 text-[14px] text-white disabled:opacity-60">Opslaan</button>
            <button type="button" onClick={() => setForm(null)} className="h-10 rounded-full px-4 text-[14px] hover:bg-black/5">Annuleer</button>
          </div>
        </form>
      )}
      {items.length === 0 && !form ? (
        <EmptyState title="Nog geen eigen AI's" benefits={["Geef Joy een vaste rol, zoals hook-coach of editor", "Kies hem bovenaan een nieuwe chat", "Pas de instructie altijd aan"]} primary={{ label: "Maak je eerste AI hierboven" }} />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {items.map((a) => (
            <li key={a.id} className="flex flex-col gap-3 rounded-card bg-surface p-5">
              <div className="flex items-start gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-pastel-pink"><Bot className="size-5" strokeWidth={1.5} /></span>
                <div className="min-w-0 flex-1"><p className="text-[16px] font-medium">{a.name}</p>{a.description && <p className="text-[13px] text-text-muted">{a.description}</p>}</div>
              </div>
              <p className="line-clamp-3 text-[13px] text-text-muted">{a.systemPrompt}</p>
              <div className="flex items-center gap-2">
                <Link href={`/chat?ai=${a.id}`} className="inline-flex h-9 items-center rounded-full bg-ink px-4 text-[13px] text-white">Chat met {a.name}</Link>
                <button aria-label={`Pas ${a.name} aan`} onClick={() => { setForm({ id: a.id, name: a.name, description: a.description, systemPrompt: a.systemPrompt }); setError(null); }} className="ml-auto grid size-9 place-items-center rounded-full hover:bg-black/5"><Pencil className="size-4" strokeWidth={1.5} /></button>
                <button aria-label={`Verwijder ${a.name}`} onClick={() => { if (confirm(`"${a.name}" verwijderen?`)) start(() => deleteCustomAi(a.id)); }} className="grid size-9 place-items-center rounded-full hover:bg-black/5"><Trash2 className="size-4" strokeWidth={1.5} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
