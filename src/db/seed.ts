import { and, eq, sql } from "drizzle-orm";
import { db, schema } from "./index";
import { autoTags } from "../lib/tagging";
import { seedDiscover } from "./seed-discover";
import { TEMPLATES } from "../lib/board-consts";

const items = [
  { type: "link", title: "Hoe je een hook schrijft die mensen laat stoppen met scrollen", url: "https://example.com/hooks", source: "web", body: { excerpt: "Zes patronen die elke dag werken." } },
  { type: "link", title: "De 1%-regel voor consistent posten", url: "https://x.com/example/status/1", source: "x", body: { excerpt: "Klein beginnen, dagelijks publiceren." } },
  { type: "link", title: "Waarom ik stopte met plannen en begon met finishen (productiviteit)", url: "https://www.linkedin.com/posts/example", source: "linkedin", body: {} },
  { type: "link", title: "Een merk bouwen als solo-ondernemer (business en brand)", url: "https://youtube.com/watch?v=example", source: "youtube", body: {} },
  { type: "note", title: "Idee: serie over mijn eerste 100 klanten", body: { text: "Elke week één klantverhaal, met cijfers." } },
  { type: "note", title: "Hook: 'Niemand vertelt je dit over freelancen'", body: { text: "Werkt goed met een tegenstelling in zin twee." } },
  { type: "note", title: "“Je consistentie telt meer dan je talent.”", isHighlight: true, body: { text: "Uit: Atomic Habits (leren en groei)" } },
  { type: "note", title: "“Schrijf voor één persoon, niet voor een publiek.”", isHighlight: true, body: { text: "Highlight uit een newsletter over schrijven" } },
  { type: "doc", title: "Contentstrategie Q1", body: { text: "Pijlers: leren, laten zien, verkopen." } },
  { type: "doc", title: "Lanceerplan digitaal product", body: { text: "Business: weken 1 t/m 4." } },
  { type: "table", title: "Contentkalender januari", body: { columns: ["Datum", "Platform", "Onderwerp"] } },
  { type: "image", title: "Moodboard merk-kleuren (design)", imageUrl: "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=600", body: {} },
  { type: "pdf", title: "Ebook: 30 dagen content (schrijven)", url: "https://example.com/ebook.pdf", body: {} },
] as const;

async function seedBoards(wsId: string) {
  await db.delete(schema.board).where(eq(schema.board.workspaceId, wsId));
  const tpl = TEMPLATES["Content-ideeën"];
  const [b] = await db.insert(schema.board).values({ workspaceId: wsId, name: "Content-ideeën", note: tpl.note }).returning();
  const cols = await db.insert(schema.boardColumn).values(tpl.columns.map((name, position) => ({ workspaceId: wsId, boardId: b.id, name, position }))).returning();
  const cards: [number, "note" | "link" | "doc", string, string][] = [
    [0, "note", "Serie: mijn eerste 100 klanten", "Elke week één klantverhaal, met cijfers."],
    [0, "note", "Waarom ik stopte met plannen", "Persoonlijk verhaal, eindigt met één tip."],
    [0, "link", "Voorbeeld-thread over hooks", "Kijk naar de eerste twee zinnen."],
    [1, "doc", "Carrousel: 7 openingszinnen", "Slide 1 = belofte, slide 7 = oproep."],
    [1, "note", "Hook-test: tegenstelling in zin twee", ""],
    [2, "note", "Post: 3 fouten bij beginnen", "Klaar, plan voor dinsdag."],
  ];
  await db.insert(schema.card).values(cards.map(([c, type, title, text], position) => ({
    workspaceId: wsId, boardId: b.id, columnId: cols[c].id, type, title, body: { text }, position,
  })));
  console.log("Boards-seed klaar");
}

async function seedPosts(wsId: string) {
  await db.delete(schema.scheduledPost).where(eq(schema.scheduledPost.workspaceId, wsId));
  const at = (days: number, h: number) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, 0, 0, 0); return d; };
  await db.insert(schema.scheduledPost).values([
    { workspaceId: wsId, body: "Mijn eerste 1.000 volgers kostten 14 maanden. De volgende 10.000 kostten 3. Wat veranderde? Ik schreef voor één persoon.", platforms: ["x", "threads"], scheduledAt: at(1, 9), status: "scheduled" },
    { workspaceId: wsId, body: "3 fouten die beginners maken met contentplanning (en wat je in plaats daarvan doet).", platforms: ["linkedin"], scheduledAt: at(2, 12), status: "scheduled" },
    { workspaceId: wsId, body: "Carrousel: 7 openingszinnen die altijd werken. Bewaar deze voor later!", platforms: ["instagram", "tiktok"], scheduledAt: at(4, 18), status: "scheduled" },
    { workspaceId: wsId, body: "Idee voor een nieuwsbrief over hoe ik mijn week plan.", platforms: ["substack"], status: "draft" },
    { workspaceId: wsId, body: "Plan je week op zondag, niet op maandag.", platforms: ["threads"], scheduledAt: at(-3, 8), publishedAt: at(-3, 8), status: "published" },
  ]);
  console.log("Posts-seed klaar");
}

async function seedStore(wsId: string) {
  await db.delete(schema.order).where(eq(schema.order.workspaceId, wsId));
  await db.delete(schema.customer).where(eq(schema.customer.workspaceId, wsId));
  await db.delete(schema.product).where(eq(schema.product.workspaceId, wsId));
  // product slugs are globally unique: add a suffix when another workspace already uses the default slug
  const taken = new Set((await db.select({ s: schema.product.slug }).from(schema.product)).map((r) => r.s));
  const slug = (base: string) => (taken.has(base) ? `${base}-${wsId.slice(0, 4)}` : base);
  const [paid, free] = await db.insert(schema.product).values([
    { workspaceId: wsId, title: "30 dagen content-template", slug: slug("30-dagen-content-template"), description: "Een Notion-template met 30 dagen aan postideeën, hooks en een kalender.\n\nInclusief een korte handleiding.", priceCents: 1900, status: "published", deliveryUrl: "https://example.com/download/content-template", tone: "blue" },
    { workspaceId: wsId, title: "Hook-checklist", slug: slug("hook-checklist"), description: "Een gratis checklist om je openingszin te testen voordat je post.", priceCents: 0, status: "published", deliveryUrl: "https://example.com/download/hook-checklist", tone: "mint" },
    { workspaceId: wsId, title: "Cursus: je eerste 1.000 volgers", slug: slug("eerste-1000-volgers"), description: "Nog in de maak.", priceCents: 4900, status: "draft", tone: "pink" },
  ]).returning();
  const customers = await db.insert(schema.customer).values([
    { workspaceId: wsId, email: "lotte@example.com", name: "Lotte" }, { workspaceId: wsId, email: "daan@example.com", name: "Daan" }, { workspaceId: wsId, email: "sanne@example.com", name: null },
  ]).returning();
  await db.insert(schema.order).values([
    { workspaceId: wsId, productId: paid.id, customerId: customers[0].id, email: customers[0].email, productTitle: paid.title, amountCents: 1900, status: "paid", provider: "demo" },
    { workspaceId: wsId, productId: paid.id, customerId: customers[1].id, email: customers[1].email, productTitle: paid.title, amountCents: 1900, status: "paid", provider: "demo" },
    { workspaceId: wsId, productId: free.id, customerId: customers[2].id, email: customers[2].email, productTitle: free.title, amountCents: 0, status: "paid", provider: "free" },
  ]);
  console.log("Store-seed klaar");
}

async function main() {
  const email = (process.argv[2] || process.env.SEED_EMAIL || process.env.E2E_EMAIL || "").toLowerCase();
  if (!email) throw new Error("Geef een e-mailadres: npm run db:seed -- jij@voorbeeld.nl");
  const [user] = await db.execute<{ id: string }>(sql`select id from auth.users where lower(email) = ${email} limit 1`);
  if (!user) throw new Error(`Geen account voor ${email}. Maak eerst een account (npm run user:create of /signup).`);

  const [existing] = await db.select({ ws: schema.workspace }).from(schema.member)
    .innerJoin(schema.workspace, eq(schema.workspace.id, schema.member.workspaceId)).where(eq(schema.member.userId, user.id)).limit(1);
  let ws = existing?.ws;
  if (!ws) {
    [ws] = await db.insert(schema.workspace).values({ name: "Jouw workspace" }).returning();
    await db.insert(schema.member).values({ workspaceId: ws.id, userId: user.id });
  } else await db.delete(schema.card).where(eq(schema.card.workspaceId, ws.id));
  console.log(`Seed voor ${email}`);

  const tagIds = new Map<string, string>();
  for (const it of items) {
    const [c] = await db.insert(schema.card).values({
      workspaceId: ws.id, type: it.type, title: it.title,
      url: "url" in it ? it.url : null, source: "source" in it ? it.source : null,
      imageUrl: "imageUrl" in it ? it.imageUrl : null,
      isHighlight: "isHighlight" in it ? it.isHighlight : false,
      body: it.body as Record<string, unknown>,
    }).returning();
    for (const name of autoTags(`${it.title} ${JSON.stringify(it.body)}`)) {
      let id = tagIds.get(name);
      if (!id) {
        const [t] = await db.select().from(schema.tag).where(and(eq(schema.tag.name, name), eq(schema.tag.workspaceId, ws.id))).limit(1);
        id = t?.id ?? (await db.insert(schema.tag).values({ workspaceId: ws.id, name }).returning())[0].id;
        tagIds.set(name, id);
      }
      await db.insert(schema.cardTag).values({ cardId: c.id, tagId: id, workspaceId: ws.id }).onConflictDoNothing();
    }
  }
  console.log(`Seed klaar: ${items.length} kaarten`);
  await seedDiscover();
  await seedBoards(ws.id);
  await seedPosts(ws.id);
  await seedStore(ws.id);
  process.exit(0);
}
main();
