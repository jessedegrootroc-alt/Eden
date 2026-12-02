import { anthropic } from "@ai-sdk/anthropic";
import { generateText, Output } from "ai";
import { z } from "zod";
import type { Answers } from "./strategy-consts";
import { claudeCodeEnabled, runClaudeCode } from "./claude-code";

export const generatedSchema = z.object({
  pillars: z.array(z.object({
    name: z.string().describe("Korte pijlernaam, max 3 woorden"),
    description: z.string().describe("Eén zin over deze pijler"),
    topics: z.array(z.object({
      title: z.string().describe("Concreet contentonderwerp"),
      stat: z.string().describe("Geschatte potentie, bijv. 'Hoog bereik verwacht'"),
      rising: z.boolean().describe("true als het onderwerp nu groeit"),
    })).min(2).max(5),
  })).min(2).max(4),
});
export type Generated = z.infer<typeof generatedSchema>;

export const hasAiKey = () => Boolean(process.env.ANTHROPIC_API_KEY) || claudeCodeEnabled();

export async function generateWithAi(a: Answers): Promise<Generated> {
  if (!process.env.ANTHROPIC_API_KEY) return generateWithClaudeCode(a);
  const topicsPer = a.hours.startsWith("Minder") ? 2 : a.hours.startsWith("2") ? 3 : 4;
  const { output } = await generateText({
    model: anthropic(process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5"),
    output: Output.object({ schema: generatedSchema }),
    system: "Je bent Joy, de assistent van Webjoy. Je bouwt een contentstrategie voor creators. Antwoord in informeel Nederlands (je/jij), kort en concreet. Gebruik geen verzonnen cijfers: 'stat' is een kwalitatieve schatting.",
    prompt: `Onderwerp: ${a.niche}\nDoelgroep: ${a.audience}\nDoel: ${a.goal}\nPlatforms: ${a.platforms.join(", ")}\nToon: ${a.tone}\nTijd per week: ${a.hours}\n\nMaak 3 contentpijlers met elk ${topicsPer} onderwerpen.`,
    abortSignal: AbortSignal.timeout(45_000),
  });
  return output;
}

/** Deterministic template used when no AI key is configured. Clearly labelled as example in the UI. */
export function exampleStrategy(a: Answers): Generated {
  const n = a.niche || "jouw vak";
  return {
    pillars: [
      { name: "Leren", description: `Deel wat je leert over ${n}.`, topics: [
        { title: `3 fouten die beginners maken met ${n}`, stat: "Hoog bereik verwacht", rising: true },
        { title: "Wat ik zou doen als ik opnieuw begon", stat: "Veel opslagen verwacht", rising: false },
        { title: "Mijn tools en workflow, stap voor stap", stat: "Stabiel bereik", rising: false },
      ] },
      { name: "Laten zien", description: "Toon je werk en je proces.", topics: [
        { title: "Een project van begin tot eind", stat: "Veel reacties verwacht", rising: true },
        { title: "Voor en na: wat veranderde er?", stat: "Hoog bereik verwacht", rising: false },
        { title: "Een dag uit mijn werkweek", stat: "Stabiel bereik", rising: false },
      ] },
      { name: a.goal.includes("verkopen") ? "Verkopen" : "Overtuigen", description: `Help ${a.audience || "je publiek"} de volgende stap zetten.`, topics: [
        { title: "Een vraag die klanten steeds stellen, beantwoord", stat: "Veel klikken verwacht", rising: false },
        { title: "Een eerlijke mening over een trend", stat: "Veel reacties verwacht", rising: true },
        { title: "Een klantverhaal met resultaat", stat: "Stabiel bereik", rising: false },
      ] },
    ],
  };
}

async function generateWithClaudeCode(a: Answers): Promise<Generated> {
  const topicsPer = a.hours.startsWith("Minder") ? 2 : a.hours.startsWith("2") ? 3 : 4;
  const text = await runClaudeCode({
    system: "Je bent Joy, de assistent van Webjoy. Je bouwt een contentstrategie voor creators in informeel Nederlands. Antwoord ALLEEN met geldige JSON, zonder uitleg of codeblok. Gebruik geen verzonnen cijfers: 'stat' is een kwalitatieve schatting.",
    prompt: `Onderwerp: ${a.niche}\nDoelgroep: ${a.audience}\nDoel: ${a.goal}\nPlatforms: ${a.platforms.join(", ")}\nToon: ${a.tone}\nTijd per week: ${a.hours}\n\nMaak 3 contentpijlers met elk ${topicsPer} onderwerpen. Formaat: {"pillars":[{"name":"...","description":"...","topics":[{"title":"...","stat":"...","rising":true}]}]}`,
    signal: AbortSignal.timeout(110_000),
  });
  const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  return generatedSchema.parse(JSON.parse(json));
}
