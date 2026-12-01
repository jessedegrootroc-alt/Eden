"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; info?: string } | null;

const email = z.email("Vul een geldig e-mailadres in.");
const password = z.string().min(8, "Je wachtwoord moet minstens 8 tekens zijn.").max(72, "Je wachtwoord mag maximaal 72 tekens zijn.");

function safeNext(v: unknown) {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : "/home";
}

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  return `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}`;
}

function friendly(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "Dit e-mailadres of wachtwoord klopt niet.";
  if (m.includes("not confirmed")) return "Bevestig eerst je e-mailadres via de mail die we je stuurden.";
  if (m.includes("already registered") || m.includes("already been registered")) return "Er bestaat al een account met dit e-mailadres. Log in.";
  if (m.includes("rate limit") || m.includes("too many")) return "Te veel pogingen. Probeer het over een paar minuten opnieuw.";
  if (m.includes("weak") || m.includes("password")) return "Kies een sterker wachtwoord.";
  return "Er ging iets mis. Probeer het opnieuw.";
}

export async function signIn(_p: AuthState, fd: FormData): Promise<AuthState> {
  const e = email.safeParse(String(fd.get("email") ?? "").trim());
  if (!e.success) return { error: e.error.issues[0].message };
  const pw = String(fd.get("password") ?? "");
  if (!pw) return { error: "Vul je wachtwoord in." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: e.data, password: pw });
  if (error) return { error: friendly(error.message) };
  redirect(safeNext(fd.get("next")));
}

export async function signUp(_p: AuthState, fd: FormData): Promise<AuthState> {
  const e = email.safeParse(String(fd.get("email") ?? "").trim());
  if (!e.success) return { error: e.error.issues[0].message };
  const p = password.safeParse(String(fd.get("password") ?? ""));
  if (!p.success) return { error: p.error.issues[0].message };
  const name = String(fd.get("name") ?? "").trim().slice(0, 60);
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email: e.data, password: p.data, options: { data: name ? { name } : {}, emailRedirectTo: `${await origin()}/auth/callback` } });
  if (error) return { error: friendly(error.message) };
  if (data.session) redirect("/home");
  return { info: "Check je mail: we stuurden een link om je account te bevestigen." };
}

export async function requestReset(_p: AuthState, fd: FormData): Promise<AuthState> {
  const e = email.safeParse(String(fd.get("email") ?? "").trim());
  if (!e.success) return { error: e.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(e.data, { redirectTo: `${await origin()}/auth/callback?next=/update-password` });
  if (error) return { error: friendly(error.message) };
  // same answer whether or not the address exists
  return { info: "Als dit e-mailadres bij ons bekend is, ligt er zo een mail met een resetlink." };
}

export async function updatePassword(_p: AuthState, fd: FormData): Promise<AuthState> {
  const p = password.safeParse(String(fd.get("password") ?? ""));
  if (!p.success) return { error: p.error.issues[0].message };
  if (fd.get("password") !== fd.get("confirm")) return { error: "De wachtwoorden zijn niet gelijk." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: p.data });
  if (error) return { error: friendly(error.message) };
  return { info: "Je wachtwoord is aangepast." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" }); // only this device, not every session
  redirect("/login");
}
