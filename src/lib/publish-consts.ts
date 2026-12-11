/**
 * Platforms you can publish to from Webjoy.
 *
 * X and Substack were taken out: X puts write access behind a paid API plan, and
 * Substack has no public write API at all.  Posts you made earlier can still name
 * them — see RETIRED — but you cannot pick them for something new.
 */
export const PLATFORMS = [
  { key: "linkedin", label: "LinkedIn", code: "in", limit: 3000 },
  { key: "youtube", label: "YouTube", code: "YT", limit: 5000 },
  { key: "instagram", label: "Instagram", code: "IG", limit: 2200 },
  { key: "threads", label: "Threads", code: "Th", limit: 500 },
  { key: "tiktok", label: "TikTok", code: "TT", limit: 2200 },
] as const;
export type PlatformKey = (typeof PLATFORMS)[number]["key"];
export const PLATFORM_KEYS = PLATFORMS.map((p) => p.key) as [PlatformKey, ...PlatformKey[]];

/** No longer selectable, but old posts still refer to them, so keep the names readable. */
const RETIRED = [
  { key: "x", label: "X", code: "X", limit: 280 },
  { key: "substack", label: "Substack", code: "Ss", limit: 5000 },
] as const;

const ALL = [...PLATFORMS, ...RETIRED] as readonly { key: string; label: string; code: string; limit: number }[];

export const labelFor = (k: string) => ALL.find((p) => p.key === k)?.label ?? k;
export const codeFor = (k: string) => ALL.find((p) => p.key === k)?.code ?? k;
export const limitOf = (k: string) => ALL.find((p) => p.key === k)?.limit ?? 5000;
export const isLive = (k: string) => PLATFORMS.some((p) => p.key === k);
export const liveOnly = (keys: string[]) => keys.filter(isLive);

/** The strictest limit among the selected platforms (or the loosest overall if none selected). */
export function limitFor(selected: string[]) {
  const picked = PLATFORMS.filter((p) => selected.includes(p.key));
  if (!picked.length) return { limit: 5000, by: null as string | null };
  const min = picked.reduce((a, b) => (b.limit < a.limit ? b : a));
  return { limit: min.limit, by: min.label };
}

export type PostRow = { id: string; body: string; platforms: string[]; scheduledAt: string | null; status: "draft" | "scheduled" | "due" | "published"; publishedAt: string | null };

/**
 * Where to send you to post. Some platforms accept the text in the URL; the rest
 * only open their editor, so there we copy to your clipboard first.
 */
export function composeUrl(platform: string, text: string): string {
  const t = encodeURIComponent(text);
  switch (platform) {
    case "linkedin": return `https://www.linkedin.com/feed/?shareActive=true&text=${t}`;
    case "threads": return `https://www.threads.com/intent/post?text=${t}`;
    case "instagram": return "https://www.instagram.com/";
    case "tiktok": return "https://www.tiktok.com/upload";
    case "youtube": return "https://studio.youtube.com/";
    default: return "#";
  }
}

/** Platforms with no way to prefill the text: copy it for the user before opening. */
export const COPY_FIRST = ["instagram", "tiktok", "youtube"];

/** What to do once you are there, so the step is never a guess. */
export const PLATFORM_HINT: Record<string, string> = {
  linkedin: "De tekst staat al in het venster. Controleer hem en plaats.",
  youtube: "Tekst gekopieerd. Plak hem in je community-post of videobeschrijving.",
  instagram: "Tekst gekopieerd. Kies je beeld en plak de tekst in het bijschrift.",
  threads: "De tekst staat al klaar in het Threads-venster.",
  tiktok: "Tekst gekopieerd. Plak hem in je bijschrift nadat je de video hebt gekozen.",
};
