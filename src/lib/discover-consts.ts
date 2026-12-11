export const CHIPS = [
  { key: "posts", label: "Posts" },
  { key: "breakouts", label: "Uitbijters" },
  { key: "gems", label: "Verborgen parels" },
  { key: "viral", label: "Nu viraal" },
  { key: "greats", label: "Alle tijden" },
] as const;
export type ChipKey = (typeof CHIPS)[number]["key"];

export const TOPICS = ["Productiviteit", "Zelfontwikkeling", "Business", "Gezondheid", "Schrijven", "Design", "Tech & AI"];
export const PLATFORMS = ["x", "linkedin", "instagram", "tiktok", "threads", "youtube"] as const;
export const PLATFORM_NAME: Record<string, string> = { x: "X", linkedin: "LinkedIn", instagram: "Instagram", tiktok: "TikTok", threads: "Threads", youtube: "YouTube" };

export const SORTS = [
  { key: "relevance", label: "Relevantie" },
  { key: "likes", label: "Meest geliked" },
  { key: "views", label: "Meest bekeken" },
  { key: "shares", label: "Meest gedeeld" },
  { key: "newest", label: "Nieuwste" },
] as const;
export type SortKey = (typeof SORTS)[number]["key"];

/** Follower bands, same idea as the ranges you can click instead of typing numbers. */
export const FOLLOWER_RANGES = [
  { key: "1k", label: "1K – 20K", min: 1_000, max: 20_000 },
  { key: "20k", label: "20K – 100K", min: 20_000, max: 100_000 },
  { key: "100k", label: "100K – 1M", min: 100_000, max: 1_000_000 },
  { key: "1m", label: "1M – 8M", min: 1_000_000, max: 8_000_000 },
  { key: "8m", label: "8M+", min: 8_000_000, max: null },
] as const;

/** How many times above the creator's own average a post must score. */
export const OUTLIERS = [3, 5, 10, 20] as const;

/** Also show posts in a creator's own top tier, even below the outlier floor. */
export const PERCENTILES = [10, 5, 1] as const;

export const PERIODS = [
  { key: "week", label: "Week", days: 7 },
  { key: "month", label: "Maand", days: 30 },
  { key: "3m", label: "3 maanden", days: 90 },
  { key: "6m", label: "6 maanden", days: 182 },
  { key: "year", label: "Jaar", days: 365 },
] as const;
export type PeriodKey = (typeof PERIODS)[number]["key"];
