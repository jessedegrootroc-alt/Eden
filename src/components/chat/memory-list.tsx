"use client";

import { useState, useTransition } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { addMemory, deleteMemory, updateMemory } from "@/app/(app)/chat/actions";
import { EmptyState } from "@/components/brand/empty-state";

type Item = { id: string; fact: string; source: string };

export function MemoryList({ items }: { items: Item[] }) {
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function add(e: React.FormEvent) {
    e.preventDefault();
    start(async () => { const r = await addMemory(draft); if (r.ok) { setDraft(""); setError(null); } else setError(r.error); });
  }
  function save(id: string) {
    start(async () => { const r = await updateMemory(id, text); if (r.ok) { setEditing(null); setError(null); } else setError(r.error); });
  }

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={add} className="flex items-center gap-2 rounded-full bg-surface p-1.5 pl-5">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={400} aria-label="Nieuw feit voor Joy" placeholder="Bijvoorbeeld: ik maak content voor freelance designers"
          className="h-10 flex-1 bg-transparent text-[14px] outline-none placeholder:text-text-muted" />
        <button disabled={pending} className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-medium text-white disabled:opacity-60"><Plus className="size-4" /> Onthoud</button>
      </form>
      {error && <p role="alert" className="px-4 text-[13px] text-destructive">{error}</p>}

      {items.length === 0 ? (
        <EmptyState title="Joy weet nog niets over je" benefits={["Vertel wie je bent en voor wie je maakt", "Joy gebruikt dit in elk antwoord", "Je kunt alles aanpassen of wissen"]} primary={{ label: "Voeg hierboven een feit toe" }} />
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((m) => (
            <li key={m.id} className="flex items-center gap-3 rounded-2xl bg-surface p-3 pl-5">
              {editing === m.id ? (
                <form className="flex flex-1 items-center gap-2" onSubmit={(e) => { e.preventDefault(); save(m.id); }}>
                  <input autoFocus value={text} onChange={(e) => setText(e.target.value)} maxLength={400} aria-label="Feit aanpassen" className="h-10 flex-1 rounded-xl bg-surface-soft px-3 text-[14px] outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
                  <button className="h-9 rounded-full bg-ink px-4 text-[13px] text-white">Opslaan</button>
                  <button type="button" onClick={() => setEditing(null)} className="h-9 rounded-full px-3 text-[13px] hover:bg-black/5">Annuleer</button>
                </form>
              ) : (
                <>
                  <p className="flex-1 text-[15px]">{m.fact}</p>
                  <span className="rounded-full bg-black/5 px-2 py-0.5 text-[11px] text-text-muted">{m.source === "chat" ? "uit chat" : "zelf toegevoegd"}</span>
                  <button aria-label={`Pas aan: ${m.fact}`} onClick={() => { setEditing(m.id); setText(m.fact); }} className="grid size-9 place-items-center rounded-full hover:bg-black/5"><Pencil className="size-4" strokeWidth={1.5} /></button>
                  <button aria-label={`Verwijder: ${m.fact}`} onClick={() => start(() => deleteMemory(m.id))} className="grid size-9 place-items-center rounded-full hover:bg-black/5"><Trash2 className="size-4" strokeWidth={1.5} /></button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
