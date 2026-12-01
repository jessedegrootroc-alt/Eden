# Webjoy

Web-app voor contentcreators: bewaren, ontdekken, strategie, Joy (AI-assistent), publiceren en verkopen.
Next.js 15 (App Router), TypeScript, Tailwind v4, shadcn/ui, Supabase (Postgres) + Drizzle, AI SDK, Playwright.

## Starten

```bash
npm install
cp .env.example .env.local     # vul minstens DATABASE_URL en de Supabase-URL/key in
npm run db:migrate             # tabellen + RLS
npm run db:seed                # voorbeelddata
npm run dev
```

Zonder `ANTHROPIC_API_KEY` draait Joy in demo-modus; zonder `STRIPE_SECRET_KEY` (sk_test_…) gebruikt de Store een demo-aankoop in development.

## Handig

| Commando | Doet |
|---|---|
| `npm run plan:pro` / `plan:free` | wisselt het plan lokaal (of via Instellingen in development) |
| `npm run db:seed` | zet alle voorbeelddata terug |
| `npx playwright test --workers=1` | alle end-to-end tests (gebruikt de echte database; draai daarna `db:seed`) |

Zie `PLAN.md` voor het ontwerp en `CHANGELOG.md` per milestone.
