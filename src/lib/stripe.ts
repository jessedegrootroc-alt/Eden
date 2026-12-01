/** Test-mode only Stripe REST helper (no SDK). */
export function stripeKey(): string | null {
  const k = process.env.STRIPE_SECRET_KEY ?? "";
  return k.startsWith("sk_test_") ? k : null;
}

export async function stripePost<T = Record<string, unknown>>(path: string, params: Record<string, string>): Promise<T> {
  const key = stripeKey();
  if (!key) throw new Error("Stripe is niet gekoppeld.");
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params), signal: AbortSignal.timeout(15000),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message ?? "Stripe-fout");
  return data as T;
}
