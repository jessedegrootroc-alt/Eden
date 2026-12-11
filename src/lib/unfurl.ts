import dns from "node:dns/promises";
import net from "node:net";

/** A normal browser UA. Sites like YouTube serve a cookie wall to anything that looks like a crawler. */
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

export type Unfurled = { title?: string; description?: string; image?: string; author?: string };

function isPrivate(ip: string): boolean {
  if (net.isIPv6(ip)) return ip === "::1" || ip.startsWith("fc") || ip.startsWith("fd") || ip.startsWith("fe80");
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254);
}

/** Refuses hosts that resolve to a private address, so a pasted link cannot reach our own network. */
export async function assertPublicHost(hostname: string): Promise<void> {
  const addrs = await dns.lookup(hostname, { all: true });
  if (addrs.some((a) => isPrivate(a.address))) throw new Error("Deze link is niet toegestaan.");
}

export function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#0?39;|&apos;|&#x27;/gi, "'").replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));
}

function meta(html: string, ...names: string[]): string | undefined {
  for (const n of names) {
    const re = new RegExp(`<meta[^>]+(?:property|name)=["']${n}["'][^>]*content=["']([^"']*)["']|<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${n}["']`, "i");
    const m = html.match(re);
    const v = m?.[1] ?? m?.[2];
    if (v) return decodeEntities(v).trim();
  }
}

export async function fetchHtml(url: URL, timeout = 8000): Promise<string> {
  await assertPublicHost(url.hostname);
  const res = await fetch(url, {
    signal: AbortSignal.timeout(timeout),
    redirect: "follow",
    headers: { "user-agent": UA, accept: "text/html,application/xhtml+xml", "accept-language": "nl,en;q=0.8" },
  });
  if (!res.ok) throw new Error(`${res.status}`);
  return (await res.text()).slice(0, 600_000);
}

// ---------- oEmbed ----------
// These endpoints return the real title and author for platforms that hide them
// behind a consent wall or render the page with JavaScript.

type OEmbed = { title?: string; author_name?: string; thumbnail_url?: string; html?: string };

function oembedEndpoint(url: URL): string | null {
  const h = url.hostname.replace(/^www\./, "");
  const target = encodeURIComponent(url.toString());
  if (h === "youtube.com" || h === "youtu.be" || h === "m.youtube.com") return `https://www.youtube.com/oembed?url=${target}&format=json`;
  if (h === "vimeo.com") return `https://vimeo.com/api/oembed.json?url=${target}`;
  if (h === "tiktok.com") return `https://www.tiktok.com/oembed?url=${target}`;
  if (h === "x.com" || h === "twitter.com") return `https://publish.twitter.com/oembed?url=${target}&omit_script=1&dnt=true`;
  return null;
}

/** Strips the markup oEmbed returns for a tweet, leaving the text of the post. */
function textFromOembedHtml(html: string): string {
  const inner = html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " ");
  return decodeEntities(inner).replace(/\s+/g, " ").replace(/\s*&mdash;.*$/, "").trim();
}

async function viaOembed(url: URL): Promise<Unfurled | null> {
  const endpoint = oembedEndpoint(url);
  if (!endpoint) return null;
  try {
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(6000), headers: { "user-agent": UA, accept: "application/json" } });
    if (!res.ok) return null;
    const data = (await res.json()) as OEmbed;
    const tweet = data.html ? textFromOembedHtml(data.html) : "";
    const title = data.title?.trim() || (tweet ? tweet.slice(0, 90) : "");
    if (!title) return null;
    return {
      title,
      author: data.author_name?.trim(),
      description: tweet && tweet !== title ? tweet : data.author_name ? `door ${data.author_name}` : undefined,
      image: data.thumbnail_url,
    };
  } catch {
    return null;
  }
}

/** Title, description and image for a pasted link. Tries oEmbed first, then Open Graph, then gives up. */
export async function unfurl(url: URL): Promise<Unfurled> {
  const fromOembed = await viaOembed(url);
  if (fromOembed) return fromOembed;
  try {
    const html = await fetchHtml(url, 6000);
    const title = meta(html, "og:title", "twitter:title") ?? (decodeEntities(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? "").trim() || undefined);
    return {
      title,
      description: meta(html, "og:description", "description", "twitter:description"),
      image: meta(html, "og:image", "twitter:image"),
      author: meta(html, "author", "article:author"),
    };
  } catch {
    return {};
  }
}

// ---------- article text, for reader mode ----------

const BLOCK = /<(p|h1|h2|h3|h4|blockquote|li)\b[^>]*>([\s\S]*?)<\/\1>/gi;

export type Article = { title?: string; blocks: { tag: string; text: string }[] };

/** Pulls the readable body out of a page: drops chrome and scripts, keeps paragraphs and headings in order. */
export function extractArticle(html: string): Article {
  const title = meta(html, "og:title", "twitter:title") ?? (decodeEntities(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? "").trim() || undefined);

  let body = html
    .replace(/<(script|style|noscript|svg|form|iframe)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<(nav|header|footer|aside)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");

  // Prefer the main content container when the page marks one.
  const main = body.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i) ?? body.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if (main && main[1].length > 400) body = main[1];

  const blocks: { tag: string; text: string }[] = [];
  for (const m of body.matchAll(BLOCK)) {
    const text = decodeEntities(m[2].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
    if (text.length < 2) continue;
    const tag = m[1].toLowerCase();
    // Skip navigation-ish one-word list items.
    if (tag === "li" && text.length < 25) continue;
    if (blocks.some((b) => b.text === text)) continue;
    blocks.push({ tag, text });
  }

  // Older pages (and plain HTML essays) have no <p> tags at all. Fall back to the
  // raw text, split on the blank lines and <br><br> the author used instead.
  if (blocks.length < 3) {
    const flat = body
      .replace(/<br\s*\/?>\s*<br\s*\/?>/gi, "\n\n")
      .replace(/<\/(div|p|section|h[1-6]|tr)>/gi, "\n\n")
      .replace(/<[^>]+>/g, " ");
    const chunks = decodeEntities(flat)
      .split(/\n{2,}/)
      .map((t) => t.replace(/[ \t ]+/g, " ").replace(/\n+/g, " ").trim())
      .filter((t) => t.length > 80);
    if (chunks.length > blocks.length) return { title, blocks: chunks.map((text) => ({ tag: "p", text })) };
  }

  return { title, blocks };
}

/** Fetches a URL and returns its readable text. Throws if the page cannot be read. */
export async function readArticle(url: URL): Promise<Article> {
  return extractArticle(await fetchHtml(url));
}
