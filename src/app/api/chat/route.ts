import { anthropic } from "@ai-sdk/anthropic";
import { streamText } from "ai";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { buildContext, demoText } from "@/lib/joy-run";
import { claudeCodeEnabled, streamClaudeCode } from "@/lib/claude-code";
import { getWorkspaceId } from "@/lib/workspace";

export const maxDuration = 60;

const body = z.object({
  chatId: z.uuid().nullable().optional(),
  customAiId: z.uuid().nullable().optional(),
  message: z.string().trim().min(1, "Typ eerst een bericht.").max(20000, "Je bericht is te lang."),
});

const enc = new TextEncoder();
const b64 = (v: unknown) => Buffer.from(JSON.stringify(v)).toString("base64");
const json = (status: number, error: string) => Response.json({ error }, { status });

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

  const { system, found, citations } = await buildContext(ws, message, customAiId);

  const history = await db.select().from(schema.message).where(eq(schema.message.chatId, chatId)).orderBy(asc(schema.message.createdAt));
  await db.insert(schema.message).values({ workspaceId: ws, chatId, role: "user", content: message });
  await db.update(schema.chat).set({ updatedAt: new Date() }).where(eq(schema.chat.id, chatId));

  const headers = { "Content-Type": "text/plain; charset=utf-8", "X-Chat-Id": chatId, "X-Citations": b64(citations), "Cache-Control": "no-store" };
  const save = (content: string) => db.insert(schema.message).values({ workspaceId: ws, chatId: chatId!, role: "assistant", content, citations });

  // Local Claude Code (own Claude login), when no API key is set and JOY_PROVIDER=claude-code.
  if (!process.env.ANTHROPIC_API_KEY && claudeCodeEnabled()) {
    const transcript = [...history.slice(-20).map((m) => `${m.role === "user" ? "Gebruiker" : "Joy"}: ${m.content}`), `Gebruiker: ${message}`, "Joy:"].join("\n\n");
    const reader = streamClaudeCode({ system, prompt: transcript, signal: req.signal }).getReader();
    let first: ReadableStreamReadResult<Uint8Array>;
    try { first = await reader.read(); } catch (e) { return json(502, (e as Error).message); } // surface login problems as a readable error
    let acc = "";
    const dec = new TextDecoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(ctrl) {
        try {
          let r = first;
          while (!r.done) { acc += dec.decode(r.value, { stream: true }); ctrl.enqueue(r.value); r = await reader.read(); }
          ctrl.close();
        } catch { ctrl.close(); }
        if (acc.trim()) await save(acc.trim());
      },
    });
    return new Response(stream, { headers });
  }

  // Demo mode: no API key configured. Still shows real retrieval from the library.
  if (!process.env.ANTHROPIC_API_KEY) {
    const text = demoText(found);
    await save(text);
    const stream = new ReadableStream({
      async start(ctrl) {
        for (const part of text.match(/[\s\S]{1,24}/g) ?? []) { ctrl.enqueue(enc.encode(part)); await new Promise((r) => setTimeout(r, 15)); }
        ctrl.close();
      },
    });
    return new Response(stream, { headers: { ...headers, "X-Demo": "1" } });
  }

  const result = streamText({
    model: anthropic(process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5"),
    system,
    messages: [...history.slice(-20).map((m) => ({ role: m.role as "user" | "assistant", content: m.content })), { role: "user" as const, content: message }],
    abortSignal: AbortSignal.timeout(55_000),
    onFinish: async ({ text }) => { if (text.trim()) await save(text); },
  });
  return result.toTextStreamResponse({ headers });
}
