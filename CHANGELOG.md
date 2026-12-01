# Changelog

## M1 — Tokens, shell, Home
- Webjoy design tokens (kleuren, radius, motion) in `globals.css`, gekoppeld aan shadcn-variabelen.
- Brand-componenten: Logo (tekst-wordmark), Smiley, DotIcon, PillButton, PastelBlock, TwoToneHeading.
- App shell: sidebar 240px (inklapbaar), mode-switcher Chat/Workspace/Store (afgeleid van route), mobiele sheet.
- Home: onboarding-kaart, links, 4 pastel-tiles, Recent en Leeslijst met empty states.
- Overige routes tonen "Komt eraan". Playwright: 12 routes + mode-switcher.

## M0 — Setup
- Next 15, Tailwind v4, shadcn, Drizzle, Supabase, AI SDK, Playwright.

## M2 — Library
- Schema (workspace, member, board, card, tag, card_tag) met Drizzle-migratie en RLS via `is_member()`; `npm run db:migrate` / `db:seed`.
- Library: zoeken (`#tag` ondersteund), 8 type-tabs, grid/lijst, tag-filter, loading/empty/error-states.
- "Plak een link": unfurl (og-tags, SSRF-bescherming, timeout) en automatische tags.
- Importers (Kindle, X, Readwise) als "binnenkort"-stub. Nog zonder echte auth: dev-workspace.

## M3 — Discover
- `discover_post`-tabel (globaal, read-only RLS) en seed van 30 mock-posts (fictieve creators).
- Discover: tabs Ontdek/Creators/Lijsten, zoeken, platformfilter, 5 filterchips, scrollbare onderwerpen, masonry-feed met uitbijter- en Top-%-badges, videoduur, statistieken.
- Opslaan/verwijderen vanuit de feed naar de Library (optimistisch). Library "Social" omvat nu ook TikTok.
- `usePlan()` + `<Gate>`/`UpsellCard`: Creators en Lijsten zijn vergrendeld op het gratis plan.

## M4 — Strategie
- Tabellen `strategy`, `pillar`, `topic` (RLS aan). Wizard met intro en 6 vragen, voortgangsbalk, validatie.
- Generatie via Vercel AI SDK (`generateText` + `Output.object`, zod-schema). Zonder `ANTHROPIC_API_KEY` een duidelijke melding en een gelabelde voorbeeldstrategie.
- Resultaat: 3 pijler-kolommen met onderwerpkaarten (schatting, "Stijgend"-badge), onderwerp toevoegen/verwijderen, pijler hernoemen, opnieuw beginnen. "Begin zelf van nul" maakt lege pijlers.
- De AI-route is nog niet met een echte sleutel getest.

## M5 — Boards
- `board_column` en `card.column_id`; boards in de sidebar onder "Mijn ruimte"; `/boards/new` met sjablonen (Leeg, Content-ideeën, Hooks, Projecten).
- Board-pagina: kruimelpad, titel, "Wat hier thuishoort"-notitie (bewaart bij verlaten), kolommen met drag & drop (dnd-kit, muis en toetsenbord) die direct worden bewaard, kaart toevoegen per kolom, kolom toevoegen, detailpaneel (bewerken/verwijderen).
- Zwevende toolbar: kaart toevoegen, kaarttype (notitie, document, tabel, link, afbeelding, PDF), reageren (stub), weergaven Kolommen/Raster/Lijst. Rechtsboven: Deel (kopieert link), sorteren (nieuwste/oudste/alfabetisch, wordt bewaard), instellingen (hernoemen, verwijderen).
- Stale-closure bug in drag-end opgelost met een synchrone ref.

## M6 — Joy
- Tabellen `chat`, `message`, `memory`, `routine`, `custom_ai` (RLS aan).
- `/api/chat`: streaming (AI SDK `streamText`), bewaart berichten, zoekt relevante bibliotheekkaarten en stuurt ze als bronnen mee; geheugen en eigen-AI-instructie gaan in de system prompt. Zonder `ANTHROPIC_API_KEY` een gelabelde demo-modus die wel de echte bronnen toont.
- Chat-UI: grote composer (Enter verstuurt), streamend antwoord, bron-chips, "Onthoud dit", chat verwijderen, recente chats in de sidebar, intro-carousel (6 stappen, eenmalig), checklist "Aan de slag".
- Geheugen (toevoegen/aanpassen/wissen), Routines (CRUD, aan/uit, "Nu uitvoeren"; geen automatische planner), Eigen AI's (CRUD, kiesbaar in nieuwe chat).

## M7 — Publiceren
- Tabel `scheduled_post` (RLS aan), seed met geplande posts, concept en gepubliceerd.
- Gating: `getPlan()` en server-side `requirePro()` in elke actie; het gratis plan ziet een upsell-kaart en geen composer. `npm run plan:pro` / `plan:free` wisselt het plan lokaal.
- Composer "schrijf één keer": platformkeuze (X, LinkedIn, Threads, Instagram, TikTok, Substack), tekenteller met strengste limiet, datum/tijd, validatie, bewaar als concept, bewerken, verwijderen.
- Lijst (gepland/concepten/gepubliceerd, filter per platform) en maandkalender (ma-zo, klik op een dag om te plannen).
- Posten is gesimuleerd: verlopen geplande posts worden als gepubliceerd gemarkeerd; er wordt niets verstuurd.
- Sidebar toont de upgrade-kaart alleen op het gratis plan.

## M8 — Store
- Tabellen `product`, `customer`, `order` (RLS; gepubliceerde producten publiek leesbaar). Werkruimte-lookup is nu "oudste workspace" in plaats van een handle, zodat de handle in M9 claimbaar blijft.
- Store-home: Ververs-knop, handle-melding, hero "Maak van wat je weet een product" met 3 stappen, cijfers (omzet, bestellingen, klanten), recente bestellingen.
- Producten: CRUD met validatie (slug, prijs, min. €0,50 of gratis, downloadlink verplicht bij publiceren). Publiek: lijst van klanten met bestellingen en besteed bedrag.
- Publieke verkooppagina `/p/[slug]` (alleen gepubliceerd) en bedankt-pagina met download na betaling.
- Betalen: Stripe Checkout via REST (geen SDK), alleen `sk_test_`-sleutels. Zonder sleutel een demo-aankoop in development; gratis producten gaan direct door. Webhook met handtekeningcontrole (`STRIPE_WEBHOOK_SECRET`). `markPaid` staat bewust buiten het server-actions-bestand.
- Stripe zelf is niet getest met een echte testsleutel.

## M9 — Instellingen, Integraties, Verdien
- `workspace.settings` (jsonb). Instellingen: workspace-naam en handle claimen (validatie, uniek, gereserveerde namen), meldingsvoorkeuren, plan en facturatie als stub met een demo-schakelaar (alleen in development, server-side geweigerd in productie).
- Integraties: echte status uit de omgeving (Supabase, Joy, Stripe testmodus); sleutels worden nooit naar de client gestuurd. Kindle, X, Readwise en Zapier als "binnenkort".
- Verdien met Webjoy: uitnodigingslink met kopieerknop en mailknop, eerlijk gemarkeerd als nog in opbouw (geen tracking, geen beloningen).
- `/new`: snelle kaart (idee, document, tabel) vanaf de Home-tegels en "Nieuw" in de sidebar.

## Echt maken (na M9)
- Echte login (Supabase Auth), middleware, een workspace per gebruiker, tenancy-checks, uitloggen per apparaat.
- Publiceren: geen gesimuleerd posten meer. Posts worden "klaar om te posten" met vooringevulde links per platform, kopieerknop en "markeer als gepost".
- Routines: echte planner (elke minuut + `/api/cron/routines`), echte uitvoering als chat, laatste/volgende run zichtbaar.
- Importers: Kindle (My Clippings.txt) en Readwise (CSV) importeren echt, zonder dubbelen.
- Reacties op kaarten, Updates-feed uit echte activiteit, tekstbijlagen in chat, referral-aanmeldingen geteld.
- Ontdek: Creators volgen en Lijsten (maken, posts toevoegen, bekijken) voor Pro.
- Pro-abonnement via Stripe Checkout (testmodus) met webhook; demo-schakelaar blijft voor development.
