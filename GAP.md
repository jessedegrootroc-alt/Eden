# Webjoy tegenover Eden

Peildatum: 11 december 2026.

Deze versie vervangt een eerdere die alleen op een tutorialtranscriptie leunde. Die zat
er op twee punten naast: hij zei dat `discover_post` 9 rijen had (het zijn er 30) en hij
beschreef een navigatie die niet meer klopt met Eden's huidige app.

## Hoe je dit document moet lezen

Elke bewering hieronder heeft een herkomst. Die staat erbij, want dat is precies waar het
de vorige keer misging.

| Merk | Betekenis |
|---|---|
| **[app]** | Zelf gezien in de ingelogde Eden-app op 11 dec 2026 |
| **[site]** | Van eden.so, hun eigen marketingpagina |
| **[oud]** | Uit de tutorialvideo of screenshots daarvan — beschrijft een **oudere** Eden |
| **[code]** | Gelezen in deze repo |
| **[?]** | Niet te controleren, zie hoofdstuk 5 |

---

## 1. Waar Webjoy al gelijk is aan Eden

Dit is meer dan eerder gedacht. Webjoy is geen losse interpretatie, het is een vrij
getrouwe kopie van de structuur.

**De drie modussen.** Eden: Eve / Home / Store **[app]**. Webjoy: Chat / Workspace /
Store **[code]**.

**De Eve-modus is item voor item gelijk** **[app]** **[code]**:

| Eden | Webjoy |
|---|---|
| New chat | Nieuwe chat |
| Memory | Geheugen |
| Updates | Updates |
| Routines | Routines |
| Custom AIs | Eigen AI's |

**De Home-modus wijkt op één punt af** **[app]** **[code]**:

| Eden | Webjoy |
|---|---|
| New | Nieuw |
| Library | Bibliotheek |
| Discover | Ontdek |
| Strategy `Beta` | Strategie `Beta` |
| Publish | Publiceren |
| **Analytics** | — ontbreekt |
| My space → Content ideas | Mijn ruimte → Content-ideeën |

Zelfs het `Beta`-label achter Strategie staat bij allebei.

**De startpagina.** Eden: "Your first steps · 1 of 4" met vier kaarten eronder — Capture
an idea, Start a document, Chat with Eve, Start a table **[app]**. Webjoy: "Je eerste
stappen · 1 van 3" met Typ een idee, Start een document, Chat met Joy, Start een tabel
**[code]**. Eden heeft vier onboardingstappen, Webjoy drie.

**Discover.** Tabbladen Discover / Creators / Lists, en de chips Posts / Breakouts /
Hidden gems / Viral now / All-time greats **[app]**. Webjoy heeft exact dezelfde vijf
chips, vertaald **[code]**.

**De bibliotheek.** Tabbladen Reading / Cards / Social / Highlights / Docs / Images /
PDFs / Tables **[site]**. Webjoy heeft dezelfde acht **[code]**.

De AI heet bij Eden **Eve**, bij Webjoy **Joy**.

---

## 2. Het structurele gat: er is geen corpus

Dit is geen scherm dat je erbij bouwt. Dit is waar Eden's hele product op staat.

Eden claimt miljoenen gevolgde posts over zeven platforms **[site]**. In de app zie je
dat terug: posts met uitbijterscores tot 5940× en "Top 1%"-labels, van makers over X,
TikTok, YouTube en Substack **[app]**.

Webjoy heeft `discover_post` met **30 handgeschreven rijen** uit `src/db/seed-discover.ts`
**[code]**. Geen scraper, geen ingestie, geen verversing. De `outlier`-waarde is een
getal dat in de seed is ingetypt, geen berekening tegen het gemiddelde van die maker.

Alles in Ontdek werkt technisch — de filters, de chips, de creator-pagina — maar het
filtert verzonnen data. Dit is het verschil tussen de demo en het product, en geen enkele
feature hieronder verandert daar iets aan.

---

## 3. Wat Webjoy mist

### 3.1 Analytics — het enige ontbrekende navigatie-item

Eden: *"See how every post performs across all your platforms: views, engagement,
followers, and what's working"* **[app]**. Op hun site uitgewerkt als "What's working for
you": je eigen onderwerpen, hooks en structuren afgezet tegen je eigen gemiddelde, over
30 dagen tot een jaar, met een conclusie als *"Curiosity gap hooks on One Person Business
get 1.9x your usual post. Do more."* **[site]**

Webjoy heeft hier niets van — geen scherm, geen tabellen **[code]**.

Let op: dit vraagt de platformkoppelingen uit 3.2. Zonder die koppelingen zijn er geen
cijfers over je eigen posts om op te rekenen.

### 3.2 Publiceren publiceert niet

`src/lib/publish.ts` zegt het zelf: *"Webjoy has no platform API access, so it never posts
on its own."* **[code]** Een geplande post krijgt status `due`, daarna open je zelf de
juiste editor met de tekst op je klembord.

Sinds 11 dec staan er vijf platforms in: LinkedIn, YouTube, Instagram, Threads, TikTok.
X en Substack zijn eruit gehaald, omdat X schrijftoegang achter een betaald API-plan zet
en Substack geen publieke schrijf-API heeft **[code]**.

Wat echt publiceren zou vragen, per platform: een eigen developer-app, een OAuth-flow,
versleutelde tokenopslag, verversen voor ze verlopen, een wachtrij die op tijd afgaat, en
afhandeling van weigeringen.

### 3.3 Verkopen en je lijst

Eden verkoopt cursussen, downloads, memberships en coaching via Stripe, met e-mail
(formulieren, welkomstreeksen, broadcasts), auto-DM's, landingspagina's op je eigen
domein, quizzes, en een community met forum en events **[site]**. Hun Custom AI kun je
zelfs verkópen, getraind op je eigen cursus **[site]**.

Webjoy heeft `product`, `customer` en `order` in het schema en de routes `/store`,
`/store/products` en `/store/audience` **[code]**. De basis ligt er, de rest niet.

### 3.4 Kleiner, maar echt

- **Plannen en grenzen.** Eden heeft een gratis plan met 100 saves; zoeken in Discover, de filters en Analytics zitten achter betaald **[app]**. Webjoy kent geen plannen **[code]**.
- **Mobiele app, Chrome-extensie, desktop-app** **[app]**. Webjoy is alleen web **[code]**.
- **Taalfilter** in Discover **[oud]**. Webjoy heeft geen taalkolom **[code]**.
- **Eigen categorieën** toevoegen in Discover **[oud]**. Webjoy heeft zeven vaste onderwerpen **[code]**.
- **Pinned boards** in de zijbalk **[oud]** — in de huidige app niet teruggezien.

---

## 4. Wat Webjoy heeft dat hier nieuw is

Op 11 december gebouwd, geen kopie van Eden maar wel in dezelfde geest **[code]**:

- **Leesmodus met highlighten** op `/read/[id]`: artikel binnenhalen, cachen, tekst selecteren en markeren. Highlights komen in je bibliotheek en kunnen naar een board.
- **Linkverrijking via oEmbed** — een YouTube-link krijgt de echte titel in plaats van "youtube.com".
- **Creator-pagina** op `/discover/creator/[handle]` met beste posts per platform én per onderwerp, plus mediaan naast topscore.
- **Filterpaneel** in Ontdek: platforms, volgersbereik, sortering, uitbijterscore, percentiel, periode, minimale cijfers.
- **Post-venster** dat je platform voor platform langs de juiste editor leidt.
- **Second-brain prompt** (`SECOND-BRAIN.md`) plus `npm run library:export`, om je bibliotheek in een losse Claude-chat te gebruiken.

---

## 5. Wat niet te controleren was

Eerlijk over de grenzen van dit document:

- **Eden's filterpaneel in de huidige app.** Zit achter het betaalde plan; kreeg het niet open **[?]**. Het paneel dat in Webjoy is gebouwd komt van een screenshot uit de **oudere** versie **[oud]**. Of Eden's huidige filters er nog zo uitzien: onbekend.
- **Analytics in detail** — zelfde reden **[?]**.
- **Publish in de app** — `/publish` stuurde door naar `/home`, vermoedelijk ook plan-gated **[?]**.
- **De Store, community, e-mail en auto-DM's in werking** — alleen van de marketingpagina **[site]**, niet zelf gezien.
- **Hoeveel posts Eden echt volgt.** Hun eigen claim **[site]**, niet verifieerbaar.

---

## 6. Volgorde die ik zou aanhouden

1. **Beslis of er ooit een echt corpus komt.** Zo niet, dan is Ontdek een demo en is verder bouwen daaraan verspilde moeite. Zo ja, dan is dat het grootste project in deze lijst en gaat het voor.
2. **LinkedIn echt laten posten.** Eén platform, technisch het minst vervelend, en het maakt in één klap duidelijk of de rest de moeite waard is.
3. **Analytics**, maar pas ná 2 — zonder koppeling geen cijfers.
4. **De winkel afmaken**, als verkopen het doel is. De tabellen liggen er al.
5. De kleine dingen uit 3.4, wanneer het uitkomt.
