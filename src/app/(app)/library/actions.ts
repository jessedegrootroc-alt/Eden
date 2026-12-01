"use server";

import dns from "node:dns/promises";
import net from "node:net";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getWorkspaceId } from "@/lib/workspace";
import { autoTags, sourceFromHost } from "@/lib/tagging";

export type AddLinkResult = { ok: true; title: string; tags: string[] } | { ok: false; error: string };

const urlSchema = z.string().trim().min(1, "Plak eerst een link.").transform((v) => (/^https?:\/\//i.test(v) ? v : `https://${v}`)).pipe(z.url("Dit lijkt geen geldige link."));

function isPrivate(ip: string): boolean {
  if (net.isIPv6(ip)) return ip === "::1" || ip.startsWith("fc") || ip.startsWith("fd") || ip.startsWith("fe80");
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254);
}

function meta(html: string, ...names: string[]): string | undefined {
  for (const n of names) {
    const re = new RegExp(`<meta[^>]+(?:property|name)=["']${n}["'][^>]*content=["']([^"']*)["']|<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${n}["']`, "i");
    const m = html.match(re);
    const v = m?.[1] ?? m?.[2];
    if (v) return v.replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').trim();
  }
}

async function unfurl(url: URL) {
  const addrs = await dns.lookup(url.hostname, { all: true });
  if (addrs.some((a) => isPrivate(a.address))) throw new Error("Deze link is niet toegestaan.");
  const res = await fetch(url, { signal: AbortSignal.timeout(6000), redirect: "follow", headers: { "user-agent": "WebjoyBot/1.0", accept: "text/html" } });
  const html = (await res.text()).slice(0, 300_000);
  const title = meta(html, "og:title", "twitter:title") ?? html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim();
  return { title, description: meta(html, "og:description", "description", "twitter:description"), image: meta(html, "og:image", "twitter:image") };
}

export async function addLink(_prev: AddLinkResult | null, formData: FormData): Promise<AddLinkResult> {
  const parsed = urlSchema.safeParse(formData.get("url"));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Ongeldige link." };
  const url = new URL(parsed.data);
  if (!["http:", "https:"].includes(url.protocol)) return { ok: false, error: "Alleen http(s)-links." };

  let info: { title?: string; description?: string; image?: string } = {};
  try { info = await unfurl(url); } catch { /* fall back to hostname below */ }
  const title = info.title || url.hostname.replace(/^www\./, "");
  const tags = autoTags(`${title} ${info.description ?? ""} ${url.hostname}`);

  try {
    const ws = await getWorkspaceId();
    const [c] = await db.insert(schema.card).values({
      workspaceId: ws, type: "link", title, url: url.toString(), source: sourceFromHost(url.hostname),
      imageUrl: info.image?.startsWith("http") ? info.image : null, body: { excerpt: info.description ?? "" },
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
