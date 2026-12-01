import { db, schema } from "./index";

const authors = [
  { name: "Lotte Verbeek", handle: "lottemaakt", followers: 48200 },
  { name: "Daan de Wit", handle: "daanbouwt", followers: 6400 },
  { name: "Sanne Akkerman", handle: "sanneschrijft", followers: 152000 },
  { name: "Milan Prins", handle: "milanfocus", followers: 9100 },
  { name: "Eva Hoekstra", handle: "evaontwerpt", followers: 23800 },
  { name: "Tim Brouwer", handle: "timtechtalks", followers: 310000 },
  { name: "Noor Bakker", handle: "noorgroeit", followers: 4300 },
  { name: "Jelle Smit", handle: "jellelanceert", followers: 77500 },
];

const tones = ["blue", "mint", "yellow", "pink", "peach"];

// [author, platform, text, media, seconds, likes, comments, shares, views, outlier, topPct, topics, daysAgo]
type Row = [number, string, string, "none" | "image" | "video", number | null, number, number, number, number, number, number | null, string[], number];
const rows: Row[] = [
  [0, "x", "Mijn eerste 1.000 volgers kostten 14 maanden. De volgende 10.000 kostten 3. Wat veranderde? Ik stopte met posten voor iedereen en begon te posten voor één persoon.", "none", null, 18400, 612, 2300, 1_200_000, 70, 1, ["Schrijven", "Zelfontwikkeling"], 3],
  [1, "linkedin", "Ik heb mijn agenda leeggemaakt voor 30 dagen. Geen meetings voor 11:00. Resultaat: 2x zoveel afgerond, 0x zoveel stress.", "none", null, 5200, 340, 410, 310_000, 12, 5, ["Productiviteit"], 6],
  [2, "instagram", "3 hooks die ik elke week hergebruik (bewaar deze) 👇", "image", null, 92000, 1800, 14000, 2_400_000, 24, 2, ["Schrijven", "Business"], 9],
  [3, "tiktok", "De 2-minuten-regel die mijn ochtend redde", "video", 47, 210000, 3200, 28000, 4_800_000, 31, 1, ["Productiviteit"], 2],
  [4, "threads", "Een merk is geen logo. Een merk is wat mensen zeggen als jij de kamer uitloopt.", "none", null, 3100, 120, 380, 90_000, 6, 12, ["Design", "Business"], 4],
  [5, "youtube", "Ik testte 5 AI-tools voor contentcreators. Alleen deze 2 bleven over.", "video", 612, 41000, 2900, 5200, 880_000, 9, 4, ["Tech & AI"], 11],
  [6, "x", "Niemand vertelt je dit over beginnen met content: je eerste 50 posts zijn oefening. Publiceer ze toch.", "none", null, 2400, 98, 330, 61_000, 22, 3, ["Schrijven", "Zelfontwikkeling"], 1],
  [7, "linkedin", "Wij verdubbelden onze omzet door één ding te schrappen. Geen nieuwe tool, geen nieuw team. Gewoon een nee.", "image", null, 7800, 540, 760, 520_000, 8, 6, ["Business"], 14],
  [0, "instagram", "Slaap is de meest onderschatte groeihack. 7 uur is geen luxe, het is infrastructuur.", "image", null, 31000, 740, 5200, 780_000, 5, 9, ["Gezondheid"], 20],
  [1, "tiktok", "Zo schrijf je een newsletter in 20 minuten", "video", 58, 88000, 1400, 9100, 1_900_000, 41, 1, ["Schrijven", "Productiviteit"], 5],
  [2, "x", "Elke grote creator begon ooit met 0 volgers en een slecht idee. Het verschil is dat zij doorgingen.", "none", null, 64000, 2100, 12000, 3_900_000, 15, 2, ["Zelfontwikkeling"], 400],
  [3, "threads", "Tip: bewaar elke goede hook die je ziet. Over een jaar heb je een goudmijn.", "none", null, 1900, 77, 210, 44_000, 10, 8, ["Schrijven"], 2],
  [4, "youtube", "Zo ontwerp je een landingspagina die wél converteert (case study)", "video", 904, 12000, 640, 1800, 260_000, 7, 7, ["Design", "Business"], 18],
  [5, "linkedin", "Stop met 'content maken'. Begin met één probleem oplossen, publiek. Dat is alles.", "none", null, 14000, 420, 2100, 640_000, 4, 10, ["Business", "Schrijven"], 30],
  [6, "instagram", "Mijn Notion-setup voor een volle contentkalender (gratis template)", "image", null, 2700, 310, 880, 51_000, 18, 3, ["Productiviteit", "Tech & AI"], 7],
  [7, "tiktok", "Ik las 52 boeken in een jaar. Dit zijn de 3 die mijn bedrijf veranderden.", "video", 63, 54000, 980, 4100, 1_100_000, 6, 8, ["Zelfontwikkeling"], 12],
  [0, "threads", "Plan je week op zondag, niet op maandag. Maandag is voor uitvoeren.", "none", null, 870, 31, 64, 18_000, 3, 20, ["Productiviteit"], 1],
  [1, "x", "Hoe ik €8.000 verdiende met een PDF van 12 pagina's en 214 e-mailadressen.", "none", null, 9600, 380, 1500, 480_000, 27, 2, ["Business"], 8],
  [2, "linkedin", "Je hoeft niet elke dag te posten. Je moet elke week iets nuttigs delen. Dat verschil bespaart je 10 uur.", "none", null, 4300, 190, 520, 210_000, 5, 11, ["Schrijven", "Productiviteit"], 16],
  [3, "youtube", "Een volledige contentstrategie in 15 minuten (stap voor stap)", "video", 905, 23000, 1100, 3400, 540_000, 11, 4, ["Business", "Schrijven"], 25],
  [4, "x", "Design-tip: maak je kop 2x zo groot en je tekst 20% lichter. Doe het en kijk wat er gebeurt.", "image", null, 15000, 260, 3100, 700_000, 13, 3, ["Design"], 10],
  [5, "instagram", "AI schrijft je post niet. AI helpt je sneller te beginnen. Dat is een groot verschil.", "image", null, 6100, 210, 900, 140_000, 4, 14, ["Tech & AI", "Schrijven"], 13],
  [6, "linkedin", "Mijn mislukte lancering in cijfers: 3 verkopen. Wat ik nu anders doe, thread hieronder.", "none", null, 3900, 450, 330, 180_000, 33, 1, ["Business"], 6],
  [7, "threads", "Wandelen is mijn beste schrijftool. Elk idee komt buiten.", "none", null, 2200, 85, 150, 52_000, 6, 9, ["Gezondheid", "Schrijven"], 3],
  [0, "tiktok", "Vijf minuten stretchen vóór je werkt. Mijn rug bedankt me.", "video", 29, 37000, 640, 2900, 920_000, 8, 5, ["Gezondheid"], 9],
  [1, "instagram", "Carrousel: de 7 beste openingszinnen van dit jaar.", "image", null, 19500, 530, 6700, 410_000, 9, 4, ["Schrijven"], 22],
  [2, "youtube", "Waarom ik stopte met trending sounds en meer groeide", "video", 487, 8800, 420, 790, 190_000, 15, 3, ["Schrijven", "Business"], 4],
  [3, "linkedin", "De beste investering van mijn carrière: één mentor, één uur per maand.", "none", null, 11000, 310, 1400, 390_000, 6, 8, ["Zelfontwikkeling", "Business"], 40],
  [4, "tiktok", "Zo kies je kleuren voor je merk in 60 seconden", "video", 61, 72000, 1250, 8300, 1_600_000, 19, 2, ["Design"], 1],
  [5, "x", "Ik bouwde een product in een weekend met AI. Dit ging goed, dit ging mis, dit kostte het.", "none", null, 5100, 270, 700, 230_000, 7, 7, ["Tech & AI", "Business"], 2],
];

export async function seedDiscover() {
  await db.delete(schema.discoverPost);
  const now = Date.now();
  await db.insert(schema.discoverPost).values(
    rows.map((r, i) => ({
      platform: r[1], authorName: authors[r[0]].name, handle: authors[r[0]].handle, followers: authors[r[0]].followers,
      text: r[2], media: r[3], videoSeconds: r[4], tone: tones[i % tones.length],
      likes: r[5], comments: r[6], shares: r[7], views: r[8], outlier: r[9], topPercent: r[10], topics: r[11],
      postedAt: new Date(now - r[12] * 86_400_000 - (i % 7) * 3_600_000),
    })),
  );
  console.log(`Discover-seed klaar: ${rows.length} posts`);
}
