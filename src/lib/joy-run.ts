import { anthropic } from "@ai-sdk/anthropic";
import { generateText } from "ai";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { findRelevantCards } from "./joy";
import { claudeCodeEnabled, runClaudeCode } from "./claude-code";

export const BASE = "Je bent Joy, de assistent in Webjoy, een app voor contentcreators. Praat informeel Nederlands (je/jij), kort en warm, een beetje speels. Gebruik de bibliotheek-fragmenten en wat je over de gebruiker weet. Verwijs naar fragmenten met [1], [2]. Verzin geen bronnen of cijfers. Als je iets niet weet, zeg dat.";

export async function buildContext(ws: string, message: string, customAiId?: string | null) {
  const [custom] = customAiId ? await db.select().from(schema.customAi).where(and(eq(schema.customAi.id, customAiId), eq(schema.customAi.workspaceId, ws))).limit(1) : [];
  const memories = await db.select().from(schema.memory).where(eq(schema.memory.workspaceId, ws)).orderBy(desc(schema.memory.createdAt)).limit(30);
  const found = await findRelevantCards(ws, message);
  const system = [
    custom ? custom.systemPrompt + "\n\n" + BASE : BASE,
    memories.length ? `Wat je over de gebruiker weet:\n${memories.map((m) => `- ${m.fact}`).join("\n")}` : "",
    found.length ? `Fragmenten uit de bibliotheek van de gebruiker:\n${found.map((f, i) => `[${i + 1}] ${f.title}: ${JSON.stringify(f.body).slice(0, 400)}`).join("\n")}` : "Er zijn geen passende fragmenten in de bibliotheek gevonden.",
  ].filter(Boolean).join("\n\n");
  return { system, found, citations: found.map((f) => ({ id: f.id, title: f.title })) };
}

export function demoText(found: { title: string }[]) {
  return found.length
    ? `Ik ben nog niet gekoppeld aan een AI-model (er staat geen sleutel ingesteld), dus ik kan nog niet echt meedenken. Wel zocht ik in je bibliotheek en vond ik ${found.length} ${found.length === 1 ? "ding" : "dingen"} die hierbij passen:\n\n${found.map((f, i) => `[${i + 1}] ${f.title}`).join("\n")}`
    : "Ik ben nog niet gekoppeld aan een AI-model (er staat geen sleutel ingesteld), dus ik kan nog niet echt meedenken. In je bibliotheek vond ik hier niets over.";
}

/** Runs a prompt as a brand-new chat (used by routines). Returns the chat id. */
export async function runPromptAsChat(ws: string, opts: { title: string; prompt: string; customAiId?: string | null }) {
  const { system, found, citations } = await buildContext(ws, opts.prompt, opts.customAiId);
  let text: string;
  if (!process.env.ANTHROPIC_API_KEY && claudeCodeEnabled()) {
    try { text = await runClaudeCode({ system, prompt: opts.prompt }); }
    catch (e) { text = (e as Error).message; }
  } else if (process.env.ANTHROPIC_API_KEY) {
    try {
      text = (await generateText({ model: anthropic(process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5"), system, prompt: opts.prompt, abortSignal: AbortSignal.timeout(55_000) })).text;
    } catch { text = "Joy kon deze routine nu niet uitvoeren. Probeer het later opnieuw."; }
  } else text = demoText(found);
  return db.transaction(async (tx) => {
    const [chat] = await tx.insert(schema.chat).values({ workspaceId: ws, title: opts.title.slice(0, 60), customAiId: opts.customAiId ?? null }).returning();
    await tx.insert(schema.message).values([
      { workspaceId: ws, chatId: chat.id, role: "user", content: opts.prompt },
      { workspaceId: ws, chatId: chat.id, role: "assistant", content: text, citations },
    ]);
    return chat.id;
  });
}
