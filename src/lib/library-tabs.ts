export const TABS = [
  { key: "reading", label: "Lezen" },
  { key: "cards", label: "Kaarten" },
  { key: "social", label: "Social" },
  { key: "highlights", label: "Highlights" },
  { key: "docs", label: "Documenten" },
  { key: "images", label: "Afbeeldingen" },
  { key: "pdfs", label: "PDF's" },
  { key: "tables", label: "Tabellen" },
] as const;
export type TabKey = (typeof TABS)[number]["key"];
