"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ExternalLink, Highlighter, Loader2, Quote, Trash2 } from "lucide-react";
import { addHighlight, deleteHighlight, highlightToBoard } from "@/app/(app)/read/actions";
import type { HighlightRow, Readable } from "@/lib/reader";
import { cn } from "@/lib/utils";

type Props = { data: Readable; initialHighlights: HighlightRow[]; boards: { id: string; name: string }[] };

const HEADING: Record<string, string> = {
  h1: "mt-8 text-[26px] font-medium tracking-tight",
  h2: "mt-8 text-[22px] font-medium tracking-tight",
  h3: "mt-6 text-[19px] font-medium",
  h4: "mt-6 text-[17px] font-medium",
};

/** Splits a paragraph so already-saved passages can be shown marked. */
function marked(text: string, needles: string[]) {
  const hit = needles.find((n) => n.length > 10 && text.includes(n));
  if (!hit) return <>{text}</>;
  const i = text.indexOf(hit);
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded bg-pastel-yellow px-0.5 text-inherit">{hit}</mark>
      {text.slice(i + hit.length)}
    </>
  );
}

export function Reader({ data, initialHighlights, boards }: Props) {
  const { card, blocks, error } = data;
  const [highlights, setHighlights] = useState(initialHighlights);
  const [sel, setSel] = useState<{ text: string; top: number; left: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const articleRef = useRef<HTMLElement>(null);

  const readSelection = useCallback(() => {
    const s = window.getSelection();
    const text = s?.toString().trim() ?? "";
    if (!s || s.rangeCount === 0 || text.length < 3 || !articleRef.current) return setSel(null);
    const range = s.getRangeAt(0);
    if (!articleRef.current.contains(range.commonAncestorContainer)) return setSel(null);
    const rect = range.getBoundingClientRect();
    const box = articleRef.current.getBoundingClientRect();
    setSel({ text, top: rect.top - box.top - 44, left: Math.max(0, rect.left - box.left + rect.width / 2 - 70) });
  }, []);

  useEffect(() => {
    document.addEventListener("selectionchange", readSelection);
    return () => document.removeEventListener("selectionchange", readSelection);
  }, [readSelection]);

  async function save() {
    if (!sel) return;
    setBusy(true);
    const res = await addHighlight(card.id, sel.text);
    setBusy(false);
    if (res.ok) {
      setHighlights((h) => [{ id: res.id, text: res.text, createdAt: new Date().toISOString() }, ...h]);
      setNote("Bewaard bij je highlights.");
      window.getSelection()?.removeAllRanges();
      setSel(null);
    } else setNote(res.error);
    setTimeout(() => setNote(null), 4000);
  }

  async function remove(id: string) {
    setHighlights((h) => h.filter((x) => x.id !== id));
    await deleteHighlight(id);
  }

  async function toBoard(id: string, boardId: string) {
    const res = await highlightToBoard(id, boardId);
    setNote(res.ok ? "Op je board gezet." : res.error ?? "Dat lukte niet.");
    setTimeout(() => setNote(null), 4000);
  }

  const needles = highlights.map((h) => h.text);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="relative flex min-w-0 flex-col gap-5">
        <header className="flex flex-col gap-2">
          <p className="eyebrow">{card.source && card.source !== "web" ? card.source : "Lezen"}{card.author ? ` · ${card.author}` : ""}</p>
          <h1 className="text-[30px] leading-tight tracking-tight">{card.title}</h1>
          {card.url && (
            <a href={card.url} target="_blank" rel="noreferrer noopener" className="inline-flex w-fit items-center gap-1.5 text-[14px] text-text-muted underline-offset-4 hover:underline">
              Open het origineel <ExternalLink className="size-3.5" />
            </a>
          )}
        </header>

        {error ? (
          <p role="status" className="rounded-card bg-pastel-peach/60 p-5 text-[15px]">{error}</p>
        ) : (
          <>
            <p className="text-[13px] text-text-muted">Selecteer een stuk tekst om het te markeren.</p>
            <article ref={articleRef} className="relative flex flex-col gap-4 text-[17px] leading-relaxed">
              {sel && (
                <button
                  onClick={save}
                  disabled={busy}
                  style={{ top: sel.top, left: sel.left }}
                  className="absolute z-20 inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-[14px] font-medium text-white shadow-lg"
                >
                  {busy ? <Loader2 className="size-4 animate-spin" /> : <Highlighter className="size-4" />} Markeer
                </button>
              )}
              {blocks.map((b, i) =>
                HEADING[b.tag] ? (
                  <h2 key={i} className={HEADING[b.tag]}>{b.text}</h2>
                ) : b.tag === "blockquote" ? (
                  <blockquote key={i} className="border-l-2 border-brand pl-4 text-text-muted">{marked(b.text, needles)}</blockquote>
                ) : b.tag === "li" ? (
                  <li key={i} className="ml-5 list-disc">{marked(b.text, needles)}</li>
                ) : (
                  <p key={i}>{marked(b.text, needles)}</p>
                ),
              )}
            </article>
          </>
        )}
      </div>

      <aside aria-label="Jouw highlights" className="flex flex-col gap-3 lg:sticky lg:top-6 lg:self-start">
        <p className="eyebrow">Highlights · {highlights.length}</p>
        {highlights.length === 0 ? (
          <p className="rounded-card border border-dashed border-foreground/15 p-4 text-[14px] text-text-muted">
            Wat je markeert komt hier te staan, en in je bibliotheek onder Highlights.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {highlights.map((h) => (
              <li key={h.id} className="group flex flex-col gap-2 rounded-2xl bg-surface p-3.5">
                <p className="flex gap-2 text-[14px] leading-snug"><Quote className="mt-0.5 size-3.5 shrink-0 text-brand" />{h.text.slice(0, 220)}{h.text.length > 220 ? "…" : ""}</p>
                <div className="flex items-center gap-1">
                  {boards.length > 0 && (
                    <select
                      defaultValue=""
                      onChange={(e) => { if (e.target.value) { void toBoard(h.id, e.target.value); e.target.value = ""; } }}
                      aria-label="Zet op een board"
                      className="h-8 max-w-[150px] rounded-full bg-black/5 px-2.5 text-[12px] outline-none"
                    >
                      <option value="">Naar board…</option>
                      {boards.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  )}
                  <button onClick={() => remove(h.id)} aria-label="Verwijder highlight" className={cn("ml-auto grid size-8 place-items-center rounded-full opacity-0 hover:bg-black/5 focus:opacity-100 group-hover:opacity-100")}>
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <Link href="/library?tab=highlights" className="text-[13px] text-text-muted underline-offset-4 hover:underline">Al je highlights</Link>
        <p role="status" className="text-[13px] text-text-muted">{note}</p>
      </aside>
    </div>
  );
}
