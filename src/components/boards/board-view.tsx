"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  DndContext, DragOverlay, KeyboardSensor, PointerSensor, closestCorners, useDroppable, useSensor, useSensors,
  type DragEndEvent, type DragOverEvent, type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowUpDown, Check, ChevronRight, FileText, GripVertical, Globe, Image as ImageIcon, LayoutGrid, List, MessageSquare,
  Plus, Columns3, Settings, Share2, StickyNote, Table2, Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CARD_TYPES, type CardTypeKey } from "@/lib/board-consts";
import type { BoardCard, BoardData } from "@/lib/boards";
import {
  addCard, addColumn, deleteBoard, renameBoard, setColumnOrder, updateBoardNote,
} from "@/app/(app)/boards/actions";
import { CardSheet } from "./card-sheet";

const ICON = { note: StickyNote, doc: FileText, table: Table2, link: Globe, image: ImageIcon, pdf: FileText } as const;
const TINT = ["bg-pastel-blue/50", "bg-pastel-mint/50", "bg-pastel-yellow/50", "bg-pastel-pink/50", "bg-pastel-peach/50"];

type Col = { id: string; name: string; ids: string[] };
type View = "columns" | "grid" | "list";

function CardBody({ card, onOpen, handle }: { card: BoardCard; onOpen: () => void; handle?: React.ReactNode }) {
  const Icon = ICON[card.type as keyof typeof ICON] ?? StickyNote;
  return (
    <div className="flex items-start gap-1 rounded-2xl bg-surface p-2 pr-3 shadow-[0_1px_0_var(--border)]">
      {handle}
      <button onClick={onOpen} className="flex min-w-0 flex-1 items-start gap-2.5 rounded-xl p-1.5 text-left">
        <Icon className="mt-0.5 size-4 shrink-0 text-text-muted" strokeWidth={1.5} />
        <span className="min-w-0">
          <span className="block text-[14px] font-medium leading-snug">{card.title}</span>
          {card.text && <span className="mt-1 line-clamp-2 block text-[12px] text-text-muted">{card.text}</span>}
        </span>
      </button>
    </div>
  );
}

function SortableCard({ card, onOpen, disabled }: { card: BoardCard; onOpen: () => void; disabled: boolean }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: card.id, disabled });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={cn(isDragging && "opacity-40")}>
      <CardBody card={card} onOpen={onOpen} handle={
        <button ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label={`Versleep ${card.title}`}
          className="mt-1 grid size-7 shrink-0 cursor-grab place-items-center rounded-full text-text-muted hover:bg-black/5 active:cursor-grabbing">
          <GripVertical className="size-4" />
        </button>
      } />
    </li>
  );
}

function Column({ col, index, cards, onOpen, onAdd }: {
  col: Col; index: number; cards: BoardCard[]; onOpen: (c: BoardCard) => void; onAdd: (colId: string, title: string) => Promise<void>;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: col.id });
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  return (
    <section aria-label={`Kolom ${col.name}`} className={cn("flex w-72 shrink-0 flex-col gap-2 rounded-card p-3 transition-colors", TINT[index % TINT.length], isOver && "ring-2 ring-brand/40")}>
      <header className="flex items-center justify-between px-2 pt-1">
        <h2 className="text-[15px] font-medium tracking-tight">{col.name}</h2>
        <span className="font-mono text-[12px] text-text-muted">{cards.length}</span>
      </header>
      <SortableContext items={col.ids} strategy={verticalListSortingStrategy}>
        <ul ref={setNodeRef} className="flex min-h-12 flex-col gap-2">
          {cards.map((c) => <SortableCard key={c.id} card={c} onOpen={() => onOpen(c)} disabled={false} />)}
        </ul>
      </SortableContext>
      {adding ? (
        <form className="flex flex-col gap-2" onSubmit={async (e) => { e.preventDefault(); if (!title.trim()) return; await onAdd(col.id, title); setTitle(""); setAdding(false); }}>
          <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} aria-label={`Nieuwe kaart in ${col.name}`} placeholder="Titel van de kaart" maxLength={200}
            className="h-10 rounded-xl bg-surface px-3 text-[14px] outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
          <div className="flex gap-2">
            <button className="h-9 rounded-full bg-ink px-4 text-[13px] text-white">Voeg toe</button>
            <button type="button" onClick={() => setAdding(false)} className="h-9 rounded-full px-3 text-[13px] hover:bg-black/5">Annuleer</button>
          </div>
        </form>
      ) : (
        <button onClick={() => setAdding(true)} className="flex h-10 items-center gap-2 rounded-full px-3 text-[13px] text-foreground/70 hover:bg-black/5">
          <Plus className="size-4" /> Kaart toevoegen
        </button>
      )}
    </section>
  );
}

export function BoardView({ data }: { data: BoardData }) {
  const [cardMap, setCardMap] = useState<Record<string, BoardCard>>(() => Object.fromEntries(data.cards.map((c) => [c.id, c])));
  const [cols, setCols] = useState<Col[]>(() => data.columns.map((c) => ({ id: c.id, name: c.name, ids: data.cards.filter((k) => k.columnId === c.id).map((k) => k.id) })));
  const [view, setView] = useState<View>("columns");
  const [name, setName] = useState(data.board.name);
  const [note, setNote] = useState(data.board.note);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selected, setSelected] = useState<BoardCard | null>(null);
  const [newType, setNewType] = useState<CardTypeKey>("note");
  const [menu, setMenu] = useState<null | "type" | "sort" | "settings" | "comment">(null);
  const [status, setStatus] = useState<string | null>(null);
  const [addingCol, setAddingCol] = useState(false);
  const [colName, setColName] = useState("");
  const [, start] = useTransition();
  const colsRef = useRef<Col[]>(cols);
  const startCols = useRef<Col[]>(cols);
  // colsRef mirrors state synchronously so drag handlers never read a stale snapshot
  const commit = (next: Col[]) => { colsRef.current = next; setCols(next); };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const flash = (m: string) => { setStatus(m); setTimeout(() => setStatus(null), 2500); };
  const findCol = (id: string) => colsRef.current.find((c) => c.id === id) ?? colsRef.current.find((c) => c.ids.includes(id));
  const activeCard = activeId ? cardMap[activeId] : null;
  const allCards = useMemo(() => cols.flatMap((c) => c.ids.map((id) => ({ card: cardMap[id], col: c.name }))), [cols, cardMap]);

  function onDragStart(e: DragStartEvent) { setActiveId(String(e.active.id)); startCols.current = colsRef.current; }

  function onDragOver({ active, over }: DragOverEvent) {
    if (!over) return;
    const from = findCol(String(active.id)); const to = findCol(String(over.id));
    if (!from || !to || from.id === to.id) return;
    const prev = colsRef.current;
    const overIsCol = prev.some((c) => c.id === over.id);
    const target = prev.find((c) => c.id === to.id)!;
    const idx = overIsCol ? target.ids.length : Math.max(0, target.ids.indexOf(String(over.id)));
    commit(prev.map((c) => c.id === from.id ? { ...c, ids: c.ids.filter((i) => i !== active.id) }
      : c.id === to.id ? { ...c, ids: [...c.ids.slice(0, idx), String(active.id), ...c.ids.slice(idx)] } : c));
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    const col = findCol(String(active.id));
    if (!col) return;
    let ids = col.ids;
    if (over && !colsRef.current.some((c) => c.id === over.id)) {
      const from = ids.indexOf(String(active.id)); const to = ids.indexOf(String(over.id));
      if (from !== -1 && to !== -1 && from !== to) {
        ids = arrayMove(ids, from, to);
        commit(colsRef.current.map((c) => (c.id === col.id ? { ...c, ids } : c)));
      }
    }
    const previous = startCols.current;
    start(async () => {
      const r = await setColumnOrder(col.id, ids);
      if (!r.ok) { commit(previous); flash("Verplaatsen mislukt. We zetten de kaart terug."); }
    });
  }

  async function add(colId: string, title: string, type: CardTypeKey = "note") {
    const c = await addCard(data.board.id, colId, type, title);
    if (!c) { flash("Kaart toevoegen mislukt."); return null; }
    setCardMap((m) => ({ ...m, [c.id]: c }));
    commit(colsRef.current.map((x) => (x.id === colId ? { ...x, ids: [...x.ids, c.id] } : x)));
    return c;
  }

  async function toolbarAdd() {
    if (!cols[0]) { flash("Voeg eerst een kolom toe."); return; }
    const label = CARD_TYPES.find((t) => t.key === newType)!.label;
    const c = await add(cols[0].id, `Nieuwe ${label.toLowerCase()}`, newType);
    if (c) setSelected(c);
  }

  function sort(kind: "newest" | "oldest" | "title") {
    setMenu(null);
    const next = colsRef.current.map((c) => {
      const ids = [...c.ids].sort((a, b) => {
        const A = cardMap[a], B = cardMap[b];
        return kind === "title" ? A.title.localeCompare(B.title, "nl") : kind === "newest" ? B.createdAt.localeCompare(A.createdAt) : A.createdAt.localeCompare(B.createdAt);
      });
      return { ...c, ids };
    });
    commit(next);
    start(async () => { await Promise.all(next.map((c) => setColumnOrder(c.id, c.ids))); });
  }

  async function share() {
    try { await navigator.clipboard.writeText(window.location.href); flash("Link gekopieerd. Alleen leden van je workspace kunnen hem openen."); }
    catch { flash("Kopiëren lukt niet in deze browser."); }
  }

  async function rename(value: string) {
    const v = value.trim();
    if (!v || v === name) return;
    const r = await renameBoard(data.board.id, v);
    if (r.ok) setName(v); else flash(r.error ?? "Hernoemen mislukt.");
  }

  const views: { key: View; label: string; icon: typeof Columns3 }[] = [
    { key: "columns", label: "Kolommen", icon: Columns3 }, { key: "grid", label: "Raster", icon: LayoutGrid }, { key: "list", label: "Lijst", icon: List },
  ];

  return (
    <div className="flex flex-col gap-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Kruimelpad" className="flex items-center gap-1.5 text-[14px] text-text-muted">
          <Link href="/home" className="hover:text-foreground">Mijn ruimte</Link>
          <ChevronRight className="size-3.5" />
          <span className="font-medium text-foreground">{name}</span>
        </nav>
        <div className="relative flex items-center gap-1">
          <button onClick={share} className="inline-flex h-9 items-center gap-2 rounded-full bg-surface px-4 text-[13px] hover:bg-white"><Share2 className="size-4" strokeWidth={1.5} /> Deel</button>
          <div className="relative">
            <button aria-label="Sorteer kaarten" aria-expanded={menu === "sort"} onClick={() => setMenu(menu === "sort" ? null : "sort")} className="grid size-9 place-items-center rounded-full bg-surface hover:bg-white"><ArrowUpDown className="size-4" strokeWidth={1.5} /></button>
            {menu === "sort" && (
              <div role="menu" className="absolute right-0 top-11 z-20 w-48 rounded-2xl bg-surface p-1.5 shadow-lg ring-1 ring-border">
                {([["newest", "Nieuwste eerst"], ["oldest", "Oudste eerst"], ["title", "Alfabetisch"]] as const).map(([k, l]) => (
                  <button key={k} role="menuitem" onClick={() => sort(k)} className="flex h-9 w-full items-center rounded-xl px-3 text-left text-[14px] hover:bg-black/5">{l}</button>
                ))}
              </div>
            )}
          </div>
          <div className="relative">
            <button aria-label="Board-instellingen" aria-expanded={menu === "settings"} onClick={() => setMenu(menu === "settings" ? null : "settings")} className="grid size-9 place-items-center rounded-full bg-surface hover:bg-white"><Settings className="size-4" strokeWidth={1.5} /></button>
            {menu === "settings" && (
              <div className="absolute right-0 top-11 z-20 flex w-64 flex-col gap-2 rounded-2xl bg-surface p-3 shadow-lg ring-1 ring-border">
                <label className="flex flex-col gap-1 text-[12px] text-text-muted">Naam van het board
                  <input defaultValue={name} maxLength={80} onBlur={(e) => rename(e.target.value)} className="h-10 rounded-xl bg-surface-soft px-3 text-[14px] text-foreground outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
                </label>
                <button onClick={() => { if (confirm(`Board "${name}" verwijderen, inclusief alle kaarten?`)) start(() => deleteBoard(data.board.id)); }}
                  className="flex h-9 items-center gap-2 rounded-xl px-2 text-[14px] text-destructive hover:bg-black/5"><Trash2 className="size-4" /> Verwijder board</button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="text-[32px] leading-tight">{name}</h1>
      </div>

      <section aria-label="Wat hier thuishoort" className="flex flex-col gap-2 rounded-card bg-surface p-5">
        <p className="eyebrow">Wat hier thuishoort</p>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => start(() => updateBoardNote(data.board.id, note))} rows={2} aria-label="Notitie van het board" maxLength={2000}
          placeholder="Schrijf kort op waar dit board voor is, dan weet je (en Joy) het later nog."
          className="w-full resize-none bg-transparent text-[15px] outline-none placeholder:text-text-muted" />
      </section>

      {view === "columns" ? (
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd} onDragCancel={() => { setActiveId(null); commit(startCols.current); }}>
          <div className="-mx-4 flex items-start gap-4 overflow-x-auto px-4 pb-4 md:-mx-10 md:px-10">
            {cols.map((c, i) => <Column key={c.id} col={c} index={i} cards={c.ids.map((id) => cardMap[id]).filter(Boolean)} onOpen={setSelected} onAdd={async (id, t) => { await add(id, t); }} />)}
            <div className="w-72 shrink-0">
              {addingCol ? (
                <form className="flex flex-col gap-2 rounded-card bg-surface p-3" onSubmit={async (e) => {
                  e.preventDefault(); if (!colName.trim()) return;
                  const c = await addColumn(data.board.id, colName);
                  if (c) { commit([...colsRef.current, { ...c, ids: [] }]); setColName(""); setAddingCol(false); } else flash("Kolom toevoegen mislukt.");
                }}>
                  <input autoFocus value={colName} onChange={(e) => setColName(e.target.value)} aria-label="Naam van de nieuwe kolom" placeholder="Naam van de kolom" maxLength={80}
                    className="h-10 rounded-xl bg-surface-soft px-3 text-[14px] outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
                  <div className="flex gap-2"><button className="h-9 rounded-full bg-ink px-4 text-[13px] text-white">Voeg toe</button>
                    <button type="button" onClick={() => setAddingCol(false)} className="h-9 rounded-full px-3 text-[13px] hover:bg-black/5">Annuleer</button></div>
                </form>
              ) : (
                <button onClick={() => setAddingCol(true)} className="flex h-12 w-full items-center justify-center gap-2 rounded-card border border-dashed border-foreground/25 text-[14px] text-text-muted hover:border-foreground/50 hover:text-foreground">
                  <Plus className="size-4" /> Kolom toevoegen
                </button>
              )}
            </div>
          </div>
          <DragOverlay>{activeCard && <CardBody card={activeCard} onOpen={() => {}} />}</DragOverlay>
        </DndContext>
      ) : allCards.length === 0 ? (
        <p className="rounded-card bg-surface p-8 text-text-muted">Dit board heeft nog geen kaarten. Voeg er een toe met de + hieronder.</p>
      ) : (
        <ul className={cn(view === "grid" ? "grid gap-3 sm:grid-cols-2 lg:grid-cols-3" : "flex flex-col gap-2")}>
          {allCards.map(({ card, col }) => card && (
            <li key={card.id} className="relative">
              <CardBody card={card} onOpen={() => setSelected(card)} />
              <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/5 px-2 py-0.5 text-[11px] text-text-muted">{col}</span>
            </li>
          ))}
        </ul>
      )}

      <div role="toolbar" aria-label="Board-gereedschap" className="fixed bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full bg-surface p-1.5 shadow-[0_10px_40px_-10px_rgba(50,50,50,.35)] ring-1 ring-border md:ml-[120px]">
        <button onClick={toolbarAdd} aria-label={`Voeg ${CARD_TYPES.find((t) => t.key === newType)!.label.toLowerCase()} toe`} className="grid size-10 place-items-center rounded-full bg-ink text-white"><Plus className="size-5" /></button>
        <div className="relative">
          <button onClick={() => setMenu(menu === "type" ? null : "type")} aria-expanded={menu === "type"} aria-label="Kies kaarttype" className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-[13px] hover:bg-black/5">
            {(() => { const I = ICON[newType]; return <I className="size-4" strokeWidth={1.5} />; })()} {CARD_TYPES.find((t) => t.key === newType)!.label}
          </button>
          {menu === "type" && (
            <div role="menu" className="absolute bottom-12 left-0 w-44 rounded-2xl bg-surface p-1.5 shadow-lg ring-1 ring-border">
              {CARD_TYPES.map((t) => { const I = ICON[t.key]; return (
                <button key={t.key} role="menuitemradio" aria-checked={newType === t.key} onClick={() => { setNewType(t.key); setMenu(null); }} className="flex h-9 w-full items-center gap-2 rounded-xl px-3 text-left text-[14px] hover:bg-black/5">
                  <I className="size-4" strokeWidth={1.5} /> {t.label} {newType === t.key && <Check className="ml-auto size-4 text-brand" />}
                </button>); })}
            </div>
          )}
        </div>
        <button onClick={() => { const first = cols.flatMap((c) => c.ids)[0]; if (first) setSelected(cardMap[first]); else flash("Voeg eerst een kaart toe om op te reageren."); }} aria-label="Reageren op een kaart" title="Open een kaart om te reageren" className="grid size-10 place-items-center rounded-full hover:bg-black/5"><MessageSquare className="size-4" strokeWidth={1.5} /></button>
        <span aria-hidden className="mx-1 h-6 w-px bg-border" />
        {views.map(({ key, label, icon: I }) => (
          <button key={key} onClick={() => setView(key)} aria-pressed={view === key} aria-label={`Weergave: ${label}`} title={label} className={cn("grid size-10 place-items-center rounded-full", view === key ? "bg-black/10" : "hover:bg-black/5")}>
            <I className="size-4" strokeWidth={1.5} />
          </button>
        ))}
      </div>

      {status && <p role="status" className="fixed bottom-24 left-1/2 z-30 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-[13px] text-white md:ml-[120px]">{status}</p>}

      <CardSheet card={selected} onClose={() => setSelected(null)}
        onSaved={(c) => setCardMap((m) => ({ ...m, [c.id]: c }))}
        onDeleted={(id) => { setCardMap((m) => { const n = { ...m }; delete n[id]; return n; }); commit(colsRef.current.map((c) => ({ ...c, ids: c.ids.filter((i) => i !== id) }))); }} />
    </div>
  );
}
