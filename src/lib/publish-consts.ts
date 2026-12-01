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

export type PostRow = { id: string; body: string; platforms: string[]; scheduledAt: string | null; status: "draft" | "scheduled" | "published"; publishedAt: string | null };
