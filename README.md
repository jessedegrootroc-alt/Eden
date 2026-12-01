# Webjoy

Web-app voor contentcreators: bewaren, ontdekken, strategie, Joy (AI-assistent), publiceren en verkopen.
Next.js 15 (App Router), TypeScript, Tailwind v4, shadcn/ui, Supabase (Postgres) + Drizzle, AI SDK, Playwright.

## Starten

```bash
npm install
cp .env.example .env.local     # vul minstens DATABASE_URL en de Supabase-URL/key in
npm run db:migrate             # tabellen + RLS
npm run user:create -- jij@voorbeeld.nl 'kies-een-wachtwoord'   # bevestigd account (of gebruik /signup)
npm run db:seed -- jij@voorbeeld.nl                              # voorbeelddata voor dat account (wist je kaarten!)
npm run dev
```

Inloggen gaat via Supabase Auth (e-mail + wachtwoord). Voor `/signup` met e-mailbevestiging moet je Supabase een werkende SMTP hebben; het script `user:create` slaat de bevestiging over.

Zonder `ANTHROPIC_API_KEY` draait Joy in demo-modus; zonder `STRIPE_SECRET_KEY` (sk_test_…) gebruikt de Store een demo-aankoop in development en werkt upgraden alleen via de demo-schakelaar. Routines draaien elke minuut via de ingebouwde planner; op serverless hosts roep je `/api/cron/routines` aan met `Authorization: Bearer $CRON_SECRET`.

## Handig

| Commando | Doet |
|---|---|
| `npm run plan:pro` / `plan:free` | wisselt het plan lokaal voor `E2E_EMAIL` (of `-- <email>`) |
| `npm run db:seed` | zet alle voorbeelddata terug |
| `npx playwright test --workers=1` | alle end-to-end tests: loggen in als `E2E_EMAIL`, gebruiken de echte database; draai daarna `db:seed` |

Zie `PLAN.md` voor het ontwerp en `CHANGELOG.md` per milestone.
