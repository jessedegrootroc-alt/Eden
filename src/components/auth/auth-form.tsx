"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { signIn, signUp, requestReset, updatePassword, type AuthState } from "@/app/(auth)/actions";
import { Smiley } from "@/components/brand/smiley";

const field = "h-12 rounded-[16px] bg-surface px-4 text-[16px] outline-none ring-1 ring-border focus:ring-2 focus:ring-brand";
type Mode = "login" | "signup" | "reset" | "update";
const CFG = {
  login: { action: signIn, cta: "Log in", fields: ["email", "password"] },
  signup: { action: signUp, cta: "Maak account", fields: ["name", "email", "password"] },
  reset: { action: requestReset, cta: "Stuur resetlink", fields: ["email"] },
  update: { action: updatePassword, cta: "Bewaar wachtwoord", fields: ["password", "confirm"] },
} as const;

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="group inline-flex h-12 items-center justify-center gap-3 rounded-full bg-ink pl-1.5 pr-6 text-[15px] font-medium text-white disabled:opacity-60">
      {pending ? <Loader2 className="ml-3 size-4 animate-spin" /> : <Smiley />} {label}
    </button>
  );
}

export function AuthForm({ mode, next, notice }: { mode: Mode; next?: string; notice?: string }) {
  const c = CFG[mode];
  const [state, action] = useActionState<AuthState, FormData>(c.action, null);
  return (
    <form action={action} className="flex flex-col gap-3" aria-label={c.cta}>
      {next && <input type="hidden" name="next" value={next} />}
      {c.fields.includes("name" as never) && <input name="name" aria-label="Je naam" placeholder="Je naam (optioneel)" autoComplete="name" maxLength={60} className={field} />}
      {c.fields.includes("email" as never) && <input name="email" type="email" required aria-label="E-mailadres" placeholder="E-mailadres" autoComplete="email" className={field} />}
      {c.fields.includes("password" as never) && <input name="password" type="password" required minLength={mode === "login" ? undefined : 8} aria-label={mode === "update" ? "Nieuw wachtwoord" : "Wachtwoord"} placeholder={mode === "update" ? "Nieuw wachtwoord" : "Wachtwoord"} autoComplete={mode === "login" ? "current-password" : "new-password"} className={field} />}
      {c.fields.includes("confirm" as never) && <input name="confirm" type="password" required minLength={8} aria-label="Herhaal wachtwoord" placeholder="Herhaal wachtwoord" autoComplete="new-password" className={field} />}
      {notice && !state && <p role="status" className="text-[13px] text-destructive">{notice}</p>}
      {state?.error && <p role="alert" className="text-[13px] text-destructive">{state.error}</p>}
      {state?.info && <p role="status" className="rounded-2xl bg-pastel-mint/60 px-4 py-3 text-[14px]">{state.info}</p>}
      <Submit label={c.cta} />
      {mode === "login" && <div className="flex justify-between text-[13px] text-text-muted"><Link href="/reset" className="underline underline-offset-4">Wachtwoord vergeten?</Link><Link href="/signup" className="underline underline-offset-4">Nog geen account?</Link></div>}
      {mode === "signup" && <p className="text-[13px] text-text-muted">Heb je al een account? <Link href="/login" className="underline underline-offset-4">Log in</Link></p>}
      {mode === "reset" && <p className="text-[13px] text-text-muted"><Link href="/login" className="underline underline-offset-4">Terug naar inloggen</Link></p>}
    </form>
  );
}
