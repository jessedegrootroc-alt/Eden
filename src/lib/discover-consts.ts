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
