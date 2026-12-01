"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { buy } from "@/app/(public)/p/actions";
import { Smiley } from "@/components/brand/smiley";

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="group inline-flex h-12 items-center gap-3 self-start rounded-full bg-ink pl-1.5 pr-6 text-[15px] font-medium text-white disabled:opacity-60">
      {pending ? <Loader2 className="ml-3 size-4 animate-spin" /> : <Smiley />} {label}
    </button>
  );
}

export function BuyForm({ slug, free, label }: { slug: string; free: boolean; label: string }) {
  const [state, action] = useActionState(buy, null);
  const f = "h-12 rounded-[16px] bg-surface px-4 text-[15px] outline-none ring-1 ring-border focus:ring-2 focus:ring-brand";
  return (
    <form action={action} aria-label="Bestellen" className="flex flex-col gap-3">
      <input type="hidden" name="slug" value={slug} />
      <input name="name" aria-label="Je naam (optioneel)" placeholder="Je naam (optioneel)" maxLength={80} autoComplete="name" className={f} />
      <input name="email" type="email" required aria-label="Je e-mailadres" placeholder="Je e-mailadres" autoComplete="email" className={f} />
      {state?.error && <p role="alert" className="text-[13px] text-destructive">{state.error}</p>}
      <Submit label={label} />
      <p className="text-[12px] text-text-muted">{free ? "Je krijgt direct toegang. We gebruiken je e-mail alleen voor deze download." : "Testmodus: er wordt niets echt afgeschreven."}</p>
    </form>
  );
}
