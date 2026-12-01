"use client";

import { useEffect, useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CARD_TYPES } from "@/lib/board-consts";
import type { BoardCard } from "@/lib/boards";
import { deleteCard, updateCard } from "@/app/(app)/boards/actions";

export function CardSheet({ card, onClose, onSaved, onDeleted }: {
  card: BoardCard | null; onClose: () => void;
  onSaved: (c: BoardCard) => void; onDeleted: (id: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (card) { setTitle(card.title); setText(card.text); setUrl(card.url); setError(null); }
  }, [card]);

  const label = CARD_TYPES.find((t) => t.key === card?.type)?.label ?? "Kaart";

  function save() {
    if (!card) return;
    start(async () => {
      const r = await updateCard(card.id, { title, text, url });
      if (!r.ok) { setError(r.error); return; }
      onSaved({ ...card, title: title.trim(), text, url: url.trim() });
      onClose();
    });
  }

  function remove() {
    if (!card || !confirm("Deze kaart verwijderen? Dit kan niet ongedaan worden gemaakt.")) return;
    start(async () => { await deleteCard(card.id); onDeleted(card.id); onClose(); });
  }

  return (
    <Sheet open={Boolean(card)} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="flex w-full flex-col gap-4 bg-surface sm:max-w-md">
        <SheetHeader>
          <p className="eyebrow">{label}</p>
          <SheetTitle>Kaart bewerken</SheetTitle>
          <SheetDescription className="sr-only">Pas de titel en inhoud van de kaart aan.</SheetDescription>
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
          <label className="flex flex-col gap-1.5 text-[13px] text-text-muted">Titel
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200}
              className="h-11 rounded-xl bg-surface-soft px-3 text-[15px] text-foreground outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
          </label>
          {(card?.type === "link" || card?.type === "pdf" || card?.type === "image") && (
            <label className="flex flex-col gap-1.5 text-[13px] text-text-muted">Link
              <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" inputMode="url"
                className="h-11 rounded-xl bg-surface-soft px-3 text-[15px] text-foreground outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
            </label>
          )}
          <label className="flex flex-1 flex-col gap-1.5 text-[13px] text-text-muted">Tekst
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={8}
              className="min-h-40 flex-1 resize-none rounded-xl bg-surface-soft p-3 text-[15px] text-foreground outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
          </label>
          {error && <p role="alert" className="text-[13px] text-destructive">{error}</p>}
        </div>
        <div className="flex items-center justify-between gap-2 p-4">
          <button onClick={remove} disabled={pending} className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] text-destructive hover:bg-black/5">
            <Trash2 className="size-4" /> Verwijder
          </button>
          <button onClick={save} disabled={pending || !title.trim()} className="h-10 rounded-full bg-ink px-6 text-[14px] font-medium text-white disabled:opacity-60">Opslaan</button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
