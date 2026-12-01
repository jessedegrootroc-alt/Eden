import { anthropic } from "@ai-sdk/anthropic";
import { streamText } from "ai";
import { and, asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { findRelevantCards } from "@/lib/joy";
import { getWorkspaceId } from "@/lib/workspace";

export const maxDuration = 60;

const body = z.object({
  chatId: z.uuid().nullable().optional(),
  customAiId: z.uuid().nullable().optional(),
  message: z.string().trim().min(1, "Typ eerst een bericht.").max(4000, "Je bericht is te lang."),
});

const enc = new TextEncoder();
const b64 = (v: unknown) => Buffer.from(JSON.stringify(v)).toString("base64");
const json = (status: number, error: string) => Response.json({ error }, { status });

const BASE = "Je bent Joy, de assistent in Webjoy, een app voor contentcreators. Praat informeel Nederlands (je/jij), kort en warm, een beetje speels. Gebruik de bibliotheek-fragmenten en wat je over de gebruiker weet. Verwijs naar fragmenten met [1], [2]. Verzin geen bronnen of cijfers. Als je iets niet weet, zeg dat.";

export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json(400, parsed.error.issues[0]?.message ?? "Ongeldig verzoek.");
  const { message, customAiId } = parsed.data;

  let ws: string;
  try { ws = await getWorkspaceId(); } catch { return json(500, "Workspace niet gevonden."); }

  // chat: reuse or create
  let chatId = parsed.data.chatId ?? null;
  if (chatId) {
    const [c] = await db.select({ id: schema.chat.id }).from(schema.chat).where(and(eq(schema.chat.id, chatId), eq(schema.chat.workspaceId, ws))).limit(1);
    if (!c) return json(404, "Deze chat bestaat niet meer.");
  } else {
    const [c] = await db.insert(schema.chat).values({ workspaceId: ws, title: message.slice(0, 60), customAiId: customAiId ?? null }).returning();
    chatId = c.id;
  }

  const [custom] = customAiId ? await db.select().from(schema.customAi).where(and(eq(schema.customAi.id, customAiId), eq(schema.customAi.workspaceId, ws))).limit(1) : [];
  const memories = await db.select().from(schema.memory).where(eq(schema.memory.workspaceId, ws)).orderBy(desc(schema.memory.createdAt)).limit(30);
  const found = await findRelevantCards(ws, message);
  const citations = found.map((f) => ({ id: f.id, title: f.title }));

  const history = await db.select().from(schema.message).where(eq(schema.message.chatId, chatId)).orderBy(asc(schema.message.createdAt));
  await db.insert(schema.message).values({ workspaceId: ws, chatId, role: "user", content: message });
  await db.update(schema.chat).set({ updatedAt: new Date() }).where(eq(schema.chat.id, chatId));

  const headers = { "Content-Type": "text/plain; charset=utf-8", "X-Chat-Id": chatId, "X-Citations": b64(citations), "Cache-Control": "no-store" };
  const save = (content: string) => db.insert(schema.message).values({ workspaceId: ws, chatId: chatId!, role: "assistant", content, citations });

  // Demo mode: no API key configured. Still shows real retrieval from the library.
  if (!process.env.ANTHROPIC_API_KEY) {
    const text = found.length
      ? `Ik ben nog niet gekoppeld aan een AI-model (er staat geen sleutel ingesteld), dus ik kan nog niet echt meedenken. Wel zocht ik in je bibliotheek en vond ik ${found.length} ${found.length === 1 ? "ding" : "dingen"} die hierbij passen:\n\n${found.map((f, i) => `[${i + 1}] ${f.title}`).join("\n")}`
      : "Ik ben nog niet gekoppeld aan een AI-model (er staat geen sleutel ingesteld), dus ik kan nog niet echt meedenken. In je bibliotheek vond ik hier niets over.";
    await save(text);
    const stream = new ReadableStream({
      async start(ctrl) {
        for (const part of text.match(/[\s\S]{1,24}/g) ?? []) { ctrl.enqueue(enc.encode(part)); await new Promise((r) => setTimeout(r, 15)); }
        ctrl.close();
      },
    });
    return new Response(stream, { headers: { ...headers, "X-Demo": "1" } });
  }

  const system = [
    custom ? custom.systemPrompt + "\n\n" + BASE : BASE,
    memories.length ? `Wat je over de gebruiker weet:\n${memories.map((m) => `- ${m.fact}`).join("\n")}` : "",
    found.length ? `Fragmenten uit de bibliotheek van de gebruiker:\n${found.map((f, i) => `[${i + 1}] ${f.title}: ${JSON.stringify(f.body).slice(0, 400)}`).join("\n")}` : "Er zijn geen passende fragmenten in de bibliotheek gevonden.",
  ].filter(Boolean).join("\n\n");

  const result = streamText({
    model: anthropic(process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5"),
    system,
    messages: [...history.slice(-20).map((m) => ({ role: m.role as "user" | "assistant", content: m.content })), { role: "user" as const, content: message }],
    abortSignal: AbortSignal.timeout(55_000),
    onFinish: async ({ text }) => { if (text.trim()) await save(text); },
  });
  return result.toTextStreamResponse({ headers });
}
