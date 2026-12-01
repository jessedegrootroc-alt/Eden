"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUp, Brain, Loader2, Paperclip, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Smiley } from "@/components/brand/smiley";
import type { ChatMessage, Citation } from "@/lib/joy";
import { addMemory, deleteChat } from "@/app/(app)/chat/actions";

type Ai = { id: string; name: string };
type Msg = ChatMessage & { pending?: boolean; error?: boolean };

const SUGGESTIONS = ["Welke hooks heb ik opgeslagen?", "Geef 3 ideeën voor een post over consistentie", "Wat heb ik bewaard over productiviteit?"];

export function ChatView({ chatId: initialChatId, initialMessages, customAis, initialAiId, autoSend }: {
  chatId: string | null; initialMessages: ChatMessage[]; customAis: Ai[]; initialAiId: string | null; autoSend?: string;
}) {
  const router = useRouter();
  const [chatId, setChatId] = useState(initialChatId);
  const [messages, setMessages] = useState<Msg[]>(initialMessages);
  const [input, setInput] = useState("");
  const [aiId, setAiId] = useState<string>(initialAiId ?? "");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function attach(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (f.size > 60_000) { flash("Dit bestand is te groot (maximaal 60 KB tekst)."); return; }
    const text = await f.text();
    if (text.includes("\u0000")) { flash("Dit lijkt geen tekstbestand."); return; }
    setInput((v) => `${v ? v + "\n\n" : ""}[Bijlage: ${f.name}]\n${text}`.slice(0, 20000));
    flash(`${f.name} toegevoegd aan je bericht.`);
  }
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages]);
  useEffect(() => () => abortRef.current?.abort(), []);
  const autoSent = useRef(false);
  useEffect(() => {
    if (autoSend && !autoSent.current) { autoSent.current = true; void send(autoSend); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flash = (m: string) => { setNote(m); setTimeout(() => setNote(null), 2500); };

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setInput("");
    setBusy(true);
    const uid = crypto.randomUUID(), aid = crypto.randomUUID();
    setMessages((m) => [...m, { id: uid, role: "user", content: message, citations: [] }, { id: aid, role: "assistant", content: "", citations: [], pending: true }]);
    const patch = (p: Partial<Msg>) => setMessages((m) => m.map((x) => (x.id === aid ? { ...x, ...p } : x)));
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    try {
      const res = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal,
        body: JSON.stringify({ chatId, customAiId: aiId || null, message }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        patch({ pending: false, error: true, content: err?.error ?? "Er ging iets mis. Probeer het zo nog eens." });
        return;
      }
      const newId = res.headers.get("X-Chat-Id");
      if (newId && newId !== chatId) { setChatId(newId); window.history.replaceState(null, "", `/chat/${newId}`); }
      let cites: Citation[] = [];
      try { const h = res.headers.get("X-Citations"); if (h) cites = JSON.parse(atob(h)); } catch { /* ignore */ }
      patch({ citations: cites });

      const reader = res.body!.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        patch({ content: acc, pending: false });
      }
      patch({ pending: false, content: acc || "Joy gaf geen antwoord. Probeer het nog eens." });
      router.refresh();
    } catch (e) {
      if ((e as Error).name !== "AbortError") patch({ pending: false, error: true, content: "De verbinding viel weg. Probeer het nog eens." });
    } finally {
      setBusy(false);
    }
  }

  async function remember(text: string) {
    const r = await addMemory(text.slice(0, 400), "chat");
    flash(r.ok ? "Opgeslagen in Geheugen." : r.error);
  }

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col">
      <h1 className="sr-only">Chat met Joy</h1>
      {chatId && !busy && (
        <button onClick={() => { if (confirm("Deze chat verwijderen?")) void deleteChat(chatId); }} className="mb-2 inline-flex h-8 items-center gap-1.5 self-end rounded-full px-3 text-[12px] text-text-muted hover:bg-black/5">
          <Trash2 className="size-3.5" /> Verwijder chat
        </button>
      )}
      <div className="flex flex-1 flex-col gap-5 pb-6" aria-live="polite">
        {messages.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 py-10 text-center">
            <Smiley tone="pink" className="size-14" />
            <p className="text-[32px] leading-tight tracking-tight">Waar wil je <span className="text-text-muted/70">mee beginnen?</span></p>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)} className="rounded-full bg-surface px-4 py-2 text-[14px] hover:bg-white">{s}</button>)}
            </div>
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className={cn("group flex flex-col gap-2", m.role === "user" ? "items-end" : "items-start")}>
            <div className={cn("max-w-[85%] whitespace-pre-wrap rounded-3xl px-5 py-3 text-[15px] leading-relaxed",
              m.role === "user" ? "bg-ink text-white" : m.error ? "bg-pastel-peach/70" : "bg-surface")}>
              {m.pending ? <span className="inline-flex items-center gap-2 text-text-muted"><Loader2 className="size-4 animate-spin" /> Joy denkt na…</span> : m.content}
            </div>
            {m.role === "assistant" && m.citations.length > 0 && !m.pending && (
              <ul aria-label="Bronnen uit je bibliotheek" className="flex max-w-[85%] flex-wrap gap-1.5">
                {m.citations.map((c, i) => (
                  <li key={c.id}><Link href={`/library?q=${encodeURIComponent(c.title.slice(0, 40))}`} className="inline-flex items-center gap-1.5 rounded-full bg-pastel-mint px-3 py-1 text-[12px] hover:brightness-95">
                    <span className="font-mono">{i + 1}</span> {c.title.length > 44 ? c.title.slice(0, 44) + "…" : c.title}
                  </Link></li>
                ))}
              </ul>
            )}
            {m.role === "user" && !busy && (
              <button onClick={() => remember(m.content)} className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[12px] text-text-muted opacity-0 hover:bg-black/5 focus:opacity-100 group-hover:opacity-100">
                <Brain className="size-3.5" /> Onthoud dit
              </button>
            )}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="sticky bottom-4 flex flex-col gap-2 rounded-[28px] bg-surface p-3 shadow-[0_10px_40px_-14px_rgba(50,50,50,.3)] ring-1 ring-border">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={2} maxLength={20000} aria-label="Bericht aan Joy" placeholder="Vraag Joy iets, of plak een idee…"
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
          className="max-h-52 w-full resize-none bg-transparent px-3 pt-2 text-[16px] outline-none placeholder:text-text-muted" />
        <div className="flex items-center gap-2">
          <input ref={fileRef} type="file" accept=".txt,.md,.csv,.json,text/plain,text/markdown,text/csv,application/json" aria-label="Tekstbestand bijvoegen" className="sr-only" tabIndex={-1} onChange={attach} />
          <button type="button" onClick={() => fileRef.current?.click()} aria-label="Tekstbestand bijvoegen" title="Voeg een tekstbestand toe (txt, md, csv, json)" className="grid size-10 place-items-center rounded-full hover:bg-black/5"><Paperclip className="size-4" strokeWidth={1.5} /></button>
          {customAis.length > 0 && !chatId && (
            <select value={aiId} onChange={(e) => setAiId(e.target.value)} aria-label="Kies een AI" className="h-9 rounded-full bg-black/5 px-3 text-[13px] outline-none">
              <option value="">Joy</option>
              {customAis.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          )}
          <span className="flex-1 text-right text-[12px] text-text-muted" role="status">{note}</span>
          <button disabled={busy || !input.trim()} aria-label="Verstuur" className="grid size-10 place-items-center rounded-full bg-ink text-white disabled:opacity-40">
            {busy ? <Loader2 className="size-4 animate-spin" /> : <ArrowUp className="size-5" />}
          </button>
        </div>
      </form>
    </div>
  );
}
