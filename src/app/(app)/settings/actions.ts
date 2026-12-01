"use server";

import { revalidatePath } from "next/cache";
import { eq, and, ne } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getUser, getWorkspace } from "@/lib/workspace";
import { stripeKey, stripePost } from "@/lib/stripe";

type Res = { ok: true } | { ok: false; error: string };
const fail = (error: string): Res => ({ ok: false, error });
const RESERVED = ["admin", "api", "app", "store", "p", "settings", "webjoy", "joy", "support", "help"];

const workspaceSchema = z.object({
  name: z.string().trim().min(2, "Geef je workspace een naam van minstens 2 tekens.").max(60, "Maximaal 60 tekens."),
  handle: z.string().trim().toLowerCase().max(30, "Maximaal 30 tekens.")
    .refine((v) => v === "" || v.length >= 3, "Een handle heeft minstens 3 tekens.")
    .refine((v) => v === "" || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v), "Gebruik alleen kleine letters, cijfers en streepjes.")
    .refine((v) => !RESERVED.includes(v), "Deze handle is gereserveerd."),
});

export async function updateWorkspace(raw: unknown): Promise<Res> {
  const r = workspaceSchema.safeParse(raw);
  if (!r.success) return fail(r.error.issues[0].message);
  const ws = await getWorkspace();
  const handle = r.data.handle || null;
  if (handle) {
    const [taken] = await db.select({ id: schema.workspace.id }).from(schema.workspace).where(and(eq(schema.workspace.handle, handle), ne(schema.workspace.id, ws.id))).limit(1);
    if (taken) return fail("Deze handle is al bezet. Probeer een andere.");
  }
  try {
    await db.update(schema.workspace).set({ name: r.data.name, handle }).where(eq(schema.workspace.id, ws.id));
  } catch {
    return fail("Opslaan mislukt. Probeer het opnieuw.");
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

const prefsSchema = z.object({ notifyOrders: z.boolean(), notifyWeekly: z.boolean(), notifyNews: z.boolean() });

export async function updatePrefs(raw: unknown): Promise<Res> {
  const r = prefsSchema.safeParse(raw);
  if (!r.success) return fail("Ongeldige voorkeuren.");
  const ws = await getWorkspace();
  await db.update(schema.workspace).set({ settings: r.data }).where(eq(schema.workspace.id, ws.id));
  revalidatePath("/settings");
  return { ok: true };
}

/** Billing is a stub. In development this lets you flip the plan to try gated features; in production it refuses. */
export async function setPlanDemo(plan: "free" | "pro"): Promise<Res> {
  if (process.env.NODE_ENV === "production") return fail("Facturatie is nog niet beschikbaar.");
  if (plan !== "free" && plan !== "pro") return fail("Ongeldig plan.");
  const ws = await getWorkspace();
  await db.update(schema.workspace).set({ plan }).where(eq(schema.workspace.id, ws.id));
  revalidatePath("/", "layout");
  return { ok: true };
}

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  return `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}`;
}

/** Real upgrade: Stripe Checkout subscription (test mode). The signed webhook flips the plan. */
export async function startProCheckout(): Promise<Res> {
  if (!stripeKey()) return fail("Stripe is nog niet gekoppeld. Zet een sk_test_-sleutel in .env.local.");
  const [ws, user, base] = await Promise.all([getWorkspace(), getUser(), origin()]);
  if (ws.plan === "pro") return fail("Je hebt al Pro.");
  let url: string | undefined;
  try {
    const s = await stripePost<{ url?: string }>("checkout/sessions", {
      mode: "subscription", success_url: `${base}/settings?upgraded=1`, cancel_url: `${base}/settings`,
      ...(user?.email ? { customer_email: user.email } : {}), client_reference_id: ws.id, "metadata[workspaceId]": ws.id,
      "subscription_data[metadata][workspaceId]": ws.id,
      "line_items[0][quantity]": "1", "line_items[0][price_data][currency]": "eur", "line_items[0][price_data][unit_amount]": "1900",
      "line_items[0][price_data][recurring][interval]": "month", "line_items[0][price_data][product_data][name]": "Webjoy Pro",
    });
    url = s.url;
  } catch { return fail("Afrekenen starten is niet gelukt. Probeer het zo opnieuw."); }
  if (!url) return fail("Afrekenen starten is niet gelukt.");
  redirect(url);
}

export async function openBillingPortal(): Promise<Res> {
  const ws = await getWorkspace();
  if (!ws.stripeCustomerId || !stripeKey()) return fail("Er is nog geen abonnement om te beheren.");
  let url: string | undefined;
  try { url = (await stripePost<{ url?: string }>("billing_portal/sessions", { customer: ws.stripeCustomerId, return_url: `${await origin()}/settings` })).url; }
  catch { return fail("Het beheerportaal is niet beschikbaar. Zet het eerst aan in je Stripe-testdashboard (Instellingen > Billing > Klantenportaal)."); }
  if (!url) return fail("Het beheerportaal is niet beschikbaar.");
  redirect(url);
}
