"use client";

import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { COPY_FIRST, PLATFORM_HINT, codeFor, composeUrl, labelFor, limitOf, liveOnly, type PostRow } from "@/lib/publish-consts";
import { cn } from "@/lib/utils";

type Props = {
  post: PostRow | null;
  onClose: () => void;
  onAllDone: (id: string) => void;
  busy?: boolean;
};

/**
 * Walks you through posting on each chosen platform, one at a time: copy the text,
 * open the right editor, tick it off. When every platform is ticked, the post is marked.
 */
export function PostNow({ post, onClose, onAllDone, busy }: Props) {
  const [done, setDone] = useState<string[]>([]);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => { setDone([]); setNote(null); }, [post?.id]);

  if (!post) return null;
  // A post made before X and Substack were dropped can still name them; there is
  // nowhere to send you, so leave them out and say so.
  const live = liveOnly(post.platforms);
  const dropped = post.platforms.filter((k) => !live.includes(k));
  const all = live.length > 0 && live.every((p) => done.includes(p));

  async function go(platform: string) {
    if (!post) return;
    if (COPY_FIRST.includes(platform)) {
      try {
        await navigator.clipboard.writeText(post.body);
        setNote(PLATFORM_HINT[platform] ?? "Tekst gekopieerd.");
      } catch {
        setNote("Kopiëren lukt niet in deze browser. Selecteer de tekst hieronder en kopieer hem zelf.");
      }
    } else {
      setNote(PLATFORM_HINT[platform] ?? null);
    }
    window.open(composeUrl(platform, post.body), "_blank", "noopener,noreferrer");
    setDone((d) => (d.includes(platform) ? d : [...d, platform]));
  }

  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-lg gap-0 overflow-hidden rounded-card bg-surface p-0">
        <div className="flex flex-col gap-1 p-6 pb-4">
          <DialogTitle className="text-[22px] font-normal tracking-tight">Post hem</DialogTitle>
          <DialogDescription className="text-[14px] text-text-muted">
            Eén platform tegelijk. Webjoy opent de juiste plek en zet je tekst klaar.
          </DialogDescription>
        </div>

        <p className="mx-6 max-h-28 overflow-auto rounded-2xl bg-surface-soft p-3 text-[14px] leading-snug">{post.body}</p>

        <ul className="flex flex-col gap-2 p-6 pt-4 empty:p-0">
          {live.map((k) => {
            const over = post.body.length - limitOf(k);
            const isDone = done.includes(k);
            return (
              <li key={k} className="flex items-center gap-3 rounded-2xl bg-surface-soft p-3">
                <span className={cn("grid size-8 shrink-0 place-items-center rounded-full font-mono text-[11px]", isDone ? "bg-brand text-white" : "bg-black/5")} aria-hidden>
                  {isDone ? <Check className="size-4" /> : codeFor(k)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px]">{labelFor(k)}</p>
                  {over > 0 && <p className="text-[12px] text-destructive">{over} tekens te lang voor {labelFor(k)}</p>}
                </div>
                <button
                  onClick={() => void go(k)}
                  className={cn("inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px]", isDone ? "bg-black/5 hover:bg-black/10" : "bg-ink text-white")}
                >
                  {COPY_FIRST.includes(k) ? <Copy className="size-3.5" /> : <ExternalLink className="size-3.5" />}
                  {isDone ? "Nog eens" : COPY_FIRST.includes(k) ? "Kopieer en open" : "Open"}
                </button>
              </li>
            );
          })}
        </ul>

        {dropped.length > 0 && (
          <p className="mx-6 -mt-2 mb-4 text-[13px] text-text-muted">
            {dropped.map(labelFor).join(" en ")} {dropped.length > 1 ? "staan" : "staat"} niet meer in Webjoy. Die {dropped.length > 1 ? "doe" : "doe"} je zelf.
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 border-t border-border p-5">
          <button
            disabled={busy}
            onClick={() => onAllDone(post.id)}
            className={cn("inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-medium disabled:opacity-60", all ? "bg-ink text-white" : "bg-surface-soft ring-1 ring-border hover:bg-white")}
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Klaar, markeer als gepost
          </button>
          <button onClick={onClose} className="h-11 rounded-full px-4 text-[14px] text-text-muted hover:bg-black/5">Later</button>
          <span role="status" className="basis-full text-[13px] text-text-muted">{note}</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
