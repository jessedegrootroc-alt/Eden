export type Integration = {
  id: string; name: string; description: string;
  status: "connected" | "needs_setup" | "soon";
  detail: string; // what to do / what is connected. Never contains secrets.
};

/** Status is derived from environment presence only. Values are never sent to the client. */
export function getIntegrations(): Integration[] {
  const has = (k: string) => Boolean(process.env[k]);
  const stripeKey = process.env.STRIPE_SECRET_KEY ?? "";
  return [
    { id: "supabase", name: "Supabase", description: "Database en inloggen voor al je data.", status: has("DATABASE_URL") && has("NEXT_PUBLIC_SUPABASE_URL") ? "connected" : "needs_setup", detail: has("DATABASE_URL") ? "Verbonden." : "Zet DATABASE_URL en NEXT_PUBLIC_SUPABASE_URL in .env.local." },
    { id: "joy", name: "Joy (Anthropic)", description: "De AI achter Joy en je strategie.", status: has("ANTHROPIC_API_KEY") ? "connected" : "needs_setup", detail: has("ANTHROPIC_API_KEY") ? "Gekoppeld." : "Zet ANTHROPIC_API_KEY in .env.local. Tot die tijd draait Joy in demo-modus." },
    { id: "stripe", name: "Stripe (testmodus)", description: "Betalingen voor je Store.", status: stripeKey.startsWith("sk_test_") ? "connected" : "needs_setup", detail: stripeKey && !stripeKey.startsWith("sk_test_") ? "Dit is geen testsleutel en wordt geweigerd. Gebruik een sk_test_-sleutel." : stripeKey ? `Testmodus actief${has("STRIPE_WEBHOOK_SECRET") ? ", webhook ingesteld." : ". Zet ook STRIPE_WEBHOOK_SECRET voor bevestigingen."}` : "Zet STRIPE_SECRET_KEY (sk_test_…) in .env.local. Tot die tijd gebruikt de Store een demo-aankoop." },
    { id: "kindle", name: "Kindle", description: "Importeer je highlights uit boeken.", status: "soon", detail: "Komt binnenkort." },
    { id: "x", name: "X-bladwijzers", description: "Bewaar je bladwijzers in je bibliotheek.", status: "soon", detail: "Komt binnenkort." },
    { id: "readwise", name: "Readwise", description: "Haal je highlights en artikelen binnen.", status: "soon", detail: "Komt binnenkort." },
    { id: "zapier", name: "Zapier", description: "Koppel Webjoy aan duizenden andere apps.", status: "soon", detail: "Komt binnenkort." },
  ];
}
