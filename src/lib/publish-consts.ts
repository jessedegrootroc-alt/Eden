export const PLATFORMS = [
  { key: "x", label: "X", code: "X", limit: 280 },
  { key: "linkedin", label: "LinkedIn", code: "in", limit: 3000 },
  { key: "threads", label: "Threads", code: "Th", limit: 500 },
  { key: "instagram", label: "Instagram", code: "IG", limit: 2200 },
  { key: "tiktok", label: "TikTok", code: "TT", limit: 2200 },
  { key: "substack", label: "Substack", code: "Ss", limit: 5000 },
] as const;
export type PlatformKey = (typeof PLATFORMS)[number]["key"];
export const PLATFORM_KEYS = PLATFORMS.map((p) => p.key) as [PlatformKey, ...PlatformKey[]];

/** The strictest limit among the selected platforms (or the loosest overall if none selected). */
export function limitFor(selected: string[]) {
  const picked = PLATFORMS.filter((p) => selected.includes(p.key));
  if (!picked.length) return { limit: 5000, by: null as string | null };
  const min = picked.reduce((a, b) => (b.limit < a.limit ? b : a));
  return { limit: min.limit, by: min.label };
}

export type PostRow = { id: string; body: string; platforms: string[]; scheduledAt: string | null; status: "draft" | "scheduled" | "due" | "published"; publishedAt: string | null };

/** Web compose pages that open with the text prefilled. Instagram/TikTok/Substack have no text-intent URL: we open their site after copying. */
export function composeUrl(platform: string, text: string): string {
  const t = encodeURIComponent(text);
  switch (platform) {
    case "x": return `https://twitter.com/intent/tweet?text=${t}`;
    case "threads": return `https://www.threads.net/intent/post?text=${t}`;
    case "linkedin": return `https://www.linkedin.com/feed/?shareActive=true&text=${t}`;
    case "instagram": return "https://www.instagram.com/";
    case "tiktok": return "https://www.tiktok.com/upload";
    case "substack": return "https://substack.com/home";
    default: return "#";
  }
}
export const COPY_FIRST = ["instagram", "tiktok", "substack"];
