# PLAN.md — Webjoy creator workspace

Status: **draft, wacht op akkoord.** Er is nog geen code geschreven.

## 0. Open punten (graag beslissen)

1. **Map**: `~/Code` bevat al andere projecten, dus ik maak `~/Code/webjoy/` aan als projectmap.
2. **Logo**: ik heb alleen een afbeelding in de chat gekregen, geen SVG-bestand. Tot er een SVG in `public/brand/webjoy-logo.svg` staat, render ik een tekst-wordmark ("Webjoy", de **e** in `#FF864A`, blauwe smile onder "jo" als inline SVG-pad).
3. **Fonts**: "Google Sans Flex" staat mogelijk nog niet in `next/font/google` voor deze Next-versie. Plan: eerst proberen, anders fallback op **Google Sans / Figtree** via next/font en een TODO. Geen zelf-gehoste fontbestanden zonder jouw akkoord.
4. **Supabase**: lokaal met `supabase start` (Docker) of een gehost project? Voorstel: lokaal, zodat er geen keys nodig zijn om te starten.
5. **Auth in M1–M2**: voorstel is een dev-login (seeded gebruiker) en echte Supabase Auth (magic link) vanaf M3.
6. **Referentie-UI**: ik bouw naar de beschrijving in de prompt. Ik kopieer geen namen, teksten of beelden van derden.

## 1. Architectuur

- **Next.js 15 App Router**, TypeScript strict. Server Components voor lijsten en data, Client Components voor interactie (dnd, composer, palette).
- **Route groups**: `(marketing)` voor publiek, `(app)` voor de ingelogde shell, `(public)` voor `/p/[slug]` verkooppagina's.
- **Data**: Supabase Postgres + Drizzle (schema en migraties), zod-schema's gedeeld tussen server actions en forms. RLS op `workspace_id` via `is_member(workspace_id)`-functie.
- **Client state**: TanStack Query voor mutaties en optimistic updates (boards, kaarten).
- **AI**: Vercel AI SDK + Anthropic, route handler `/api/chat` (streaming) en `/api/strategy/generate` (structured output met zod). Model-ID via env.
- **Plan gating**: één `usePlan()` hook plus `<Gate feature="…">` component (slotje + upsell-kaart, nooit een dode klik).
- **i18n**: alleen nl-NL. Copy centraal in `src/copy/nl.ts` zodat strings niet door componenten verspreid raken.

## 2. Mappenstructuur

```
webjoy/
  public/brand/            # logo-SVG
  src/
    app/
      (marketing)/         # evt. korte landingspagina
      (app)/
        layout.tsx         # AppShell
        home/              # M1
        library/           # M2
        discover/          # M3
        strategy/          # M4
        boards/[id]/       # M5
        chat/              # M6  (+ memory, routines, custom-ais)
        publish/           # M7
        store/             # M8  (+ products, audience, ...)
        settings/ integrations/ refer/   # M9
      (public)/p/[slug]/   # publieke verkooppagina
      api/chat, api/strategy, api/unfurl, api/stripe/webhook
    components/
      ui/                  # shadcn-primitives (getuned op tokens)
      brand/               # Logo, Smiley, DotCluster, DotIcon, PillButton
      shell/               # Sidebar, ModeSwitcher, UpgradeCard, WorkspaceSwitcher, PromoBanner, CommandPalette
      feed/ boards/ chat/ strategy/ store/ states/   # feature-componenten
    db/ schema.ts, migrations/, seed.ts
    lib/ plan.ts, supabase/, ai/, zod/
    hooks/ usePlan.ts, useHotkeys.ts
    copy/nl.ts
  tests/e2e/               # Playwright smoke per route
  .env.example
```

## 3. Design tokens (M1, eerst)

Alle tokens uit de prompt als CSS-variabelen in `globals.css` plus Tailwind v4 `@theme`: kleuren, radius (999 / 16 / 24), type-schaal (12/14/16/20/32/60/90), 4px-spacing, motion (200ms ease-out). Dark mode: variabelen worden al gescheiden zodat dit later alleen een tweede set is. Light is de standaard.

Basiscomponenten, gebouwd op shadcn/Radix:

| Component | Opmerking |
|---|---|
| `PillButton` (ink, met peach smiley-badge) | smiley knipoogt bij hover |
| `PillButton` paper / `IconButton` rond | aria-label verplicht |
| `Card`, `PastelBlock` | blauw / mint / geel / roze / peach, dot-icon linksboven, titel linksonder |
| `DotIcon`, `DotCluster` | oranje stippenrasters, SVG |
| `Smiley` | zwevende pastelcirkels, spaarzaam in de app |
| `TwoToneHeading` | eerste deel `--text`, laatste woorden grijs |
| `Eyebrow` | JetBrains Mono, uppercase |
| `Stat` | pijl, groot getal, caption, hairline |
| `EmptyState` | tweedelig: links copy plus 3 vinkjes plus knoppen, rechts pastel-illustratie |
| `Skeleton` | shimmer |

## 4. Routes

| Route | Scherm | Mijlpaal |
|---|---|---|
| `/home` | Home: onboarding-checklist, 4 quick-action tiles, Recents, Reading | M1 |
| `/library` | Library: zoeken, type-tabs, grid/list, link opslaan, importers (stub) | M2 |
| `/discover` | Discover/Creators/Lists, filters, masonry-feed | M3 |
| `/strategy` | Wizard en pillar-resultaat | M4 |
| `/boards/[id]` | Kanban/canvas, toolbar, dnd | M5 |
| `/chat`, `/chat/[id]`, `/chat/memory`, `/chat/routines`, `/chat/custom` | Joy | M6 |
| `/publish` | Queue, kalender/lijst, upsell | M7 |
| `/store/*` (home, site, products, audience, email, auto-dm, marketing, calendar), `/p/[slug]` | Store | M8 |
| `/settings`, `/integrations`, `/refer` | Formulieren, stubs | M9 |

Globaal: ⌘K command palette, ⌘N nieuw, Esc sluit overlays. Mobiel (<768px): sidebar wordt een sheet, masonry één kolom.

## 5. App shell (M1)

- Sidebar 240px, inklapbaar (knop rechtsonder), achtergrond `#EDE8E2`.
- Bovenin logo plus mode-switcher (`Chat | Workspace | Store`). De modus bepaalt de navigatie, afgeleid van de route-prefix zodat refresh en deeplinks kloppen.
- Navigatie per modus volgens de prompt (Workspace / Joy / Store). Ongebouwde routes tonen een nette "Komt eraan"-state, geen 404.
- Onderin: sluitbare upgrade-kaart, workspace-switcher. Optioneel sluitbare promo-balk met countdown.
- Content max-width ~1100px, gecentreerd.

## 6. Datamodel (verfijning van de schets)

Alle tabellen hebben `id uuid`, `workspace_id`, `created_at`, `updated_at`. RLS: lezen en schrijven alleen als `is_member(workspace_id)`. Uitzonderingen: `discover_post` (globale seed, read-only voor iedereen) en publiek leesbare `product` met `status = 'published'`.

- **Identiteit**: `workspace` (naam, handle, plan: `free|pro`), `member` (user_id, role)
- **Content**: `board` (naam, note, view), `board_column`, `card` (type `note|doc|table|link|image|pdf`, body jsonb, `board_id`, `column_id`, position), `tag`, `card_tag`, `saved_item` (url, titel, bron, auto-tags, `card_id`)
- **Discover**: `discover_post` (platform, author, handle, tekst, media, stats, outlier-badge, topics)
- **Strategie**: `strategy` (antwoorden jsonb), `pillar`, `topic` (stats, `rising`)
- **Joy**: `chat`, `message` (role, parts jsonb, citaties naar `card_id`), `memory` (fact, bron), `routine` (prompt, schedule), `custom_ai` (naam, system prompt)
- **Publish**: `scheduled_post` (platform, body, `scheduled_at`, status; posten wordt gemockt)
- **Store**: `product`, `order`, `customer` (Stripe **test mode**)
- **Overig**: `onboarding_progress`, `plan_usage`

Beslissing: kaarten leven in `card` met een JSON-body per type. Dat houdt de Library (alle kaarten) en Boards (kaarten met `board_id`) op één bron.

## 7. Milestones

Na elke milestone: dev server draaien, `tsc --noEmit`, lint, Playwright smoke-test, screenshot-vergelijking, korte changelog in `CHANGELOG.md`.

0. **Setup**: `create-next-app`, Tailwind v4, shadcn, fonts, Drizzle, Playwright, `.env.example`, lokale Supabase.
1. **M1: Tokens + shell + Home.** Tokens, brand-componenten, sidebar met 3 modi, Home met onboarding-kaart, tiles, Recents.
2. **M2: Library.** Schema en seed, zoeken en tabs, "Plak een link" met unfurl en auto-tag.
3. **M3: Discover.** Seed-feed, filterchips, masonry, opslaan naar Library.
4. **M4: Strategy.** Wizard, AI-generatie, pillars-weergave, opslaan.
5. **M5: Boards.** Kolommen en kaarten, dnd-kit, floating toolbar, view-switch.
6. **M6: Joy.** Intro-carousel, streaming chat met citaties, Memory, Routines, Custom AIs.
7. **M7: Publish.** Queue, kalender/lijst, plan-gating.
8. **M8: Store.** Producten CRUD, publieke pagina, Audience, Stripe test mode.
9. **M9: Settings, Integrations, Refer.** Formulieren en stubs; dark mode als er tijd is.

## 8. Kwaliteitslat (geldt per scherm)

- Loading-, empty- en error-state voor elke lijst; nooit "undefined" of een ruwe ID.
- Responsive tot 390px. Toegankelijk: focusringen, aria-labels op icoonknoppen, AA-contrast. Let op: `--text-muted` (62% op `#F3EFEA`) haalt AA voor bodytekst, `--text-subtle` (22%) alleen voor decoratie en placeholders-niet-essentieel.
- Seed-script zodat elk scherm vanaf de eerste run gevuld is.
- Geen secrets in code; alles via `.env.local` met `.env.example`.

## 9. Nieuwe dependencies buiten de stack

Alleen gevraagd wanneer nodig. Verwacht: `cmdk` (command palette), `zustand` is **niet** nodig, `date-fns` (planning/kalender), `unfurl`-achtige parser voor link-metadata (`cheerio`). Ik vraag per pakket akkoord.
