"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getWorkspaceId } from "@/lib/workspace";
import { autoTags, sourceFromHost } from "@/lib/tagging";
import { unfurl } from "@/lib/unfurl";

export type AddLinkResult = { ok: true; title: string; tags: string[] } | { ok: false; error: string };

const urlSchema = z.string().trim().min(1, "Plak eerst een link.").transform((v) => (/^https?:\/\//i.test(v) ? v : `https://${v}`)).pipe(z.url("Dit lijkt geen geldige link."));

export async function addLink(_prev: AddLinkResult | null, formData: FormData): Promise<AddLinkResult> {
  const parsed = urlSchema.safeParse(formData.get("url"));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Ongeldige link." };
  const url = new URL(parsed.data);
  if (!["http:", "https:"].includes(url.protocol)) return { ok: false, error: "Alleen http(s)-links." };

  const info = await unfurl(url);
  const title = info.title || url.hostname.replace(/^www\./, "");
  const tags = autoTags(`${title} ${info.description ?? ""} ${info.author ?? ""} ${url.hostname}`);

  try {
    const ws = await getWorkspaceId();
    const [c] = await db.insert(schema.card).values({
      workspaceId: ws, type: "link", title, url: url.toString(), source: sourceFromHost(url.hostname),
      imageUrl: info.image?.startsWith("http") ? info.image : null, body: { excerpt: info.description ?? "", author: info.author ?? "" },
    }).returning();
    for (const name of tags) {
      const [t] = await db.select().from(schema.tag).where(and(eq(schema.tag.name, name), eq(schema.tag.workspaceId, ws))).limit(1);
      const id = t?.id ?? (await db.insert(schema.tag).values({ workspaceId: ws, name }).returning())[0].id;
      await db.insert(schema.cardTag).values({ cardId: c.id, tagId: id, workspaceId: ws }).onConflictDoNothing();
    }
  } catch {
    return { ok: false, error: "Opslaan mislukt. Probeer het zo opnieuw." };
  }
  revalidatePath("/library");
  return { ok: true, title, tags };
}
