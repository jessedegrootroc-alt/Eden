"use client";

import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";

export function ReferCard({ code }: { code: string }) {
  const [copied, setCopied] = useState<"ok" | "fail" | null>(null);
  const link = typeof window === "undefined" ? `/?ref=${code}` : `${window.location.origin}/?ref=${code}`;
  async function copy() {
    try { await navigator.clipboard.writeText(`${window.location.origin}/?ref=${code}`); setCopied("ok"); } catch { setCopied("fail"); }
    setTimeout(() => setCopied(null), 2500);
  }
  return (
    <section aria-label="Jouw uitnodigingslink" className="flex flex-col gap-4 rounded-card bg-surface p-6 md:p-7">
      <h2 className="text-[20px]">Jouw uitnodigingslink</h2>
      <div className="flex flex-wrap items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-xl bg-surface-soft px-4 py-3 font-mono text-[14px]" suppressHydrationWarning>{link}</code>
        <button onClick={copy} className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-medium text-white">{copied === "ok" ? <Check className="size-4" /> : <Copy className="size-4" />} {copied === "ok" ? "Gekopieerd" : "Kopieer link"}</button>
        <a href={`mailto:?subject=${encodeURIComponent("Probeer Webjoy")}&body=${encodeURIComponent(`Ik gebruik Webjoy om mijn content te plannen. Kijk even mee: /?ref=${code}`)}`} className="inline-flex h-11 items-center gap-2 rounded-full bg-black/5 px-5 text-[14px] hover:bg-black/10"><Mail className="size-4" /> Mail een vriend</a>
      </div>
      <p role="status" className="text-[13px] text-text-muted">{copied === "fail" ? "Kopiëren lukt niet in deze browser. Selecteer de link en kopieer hem zelf." : ""}</p>
    </section>
  );
}
