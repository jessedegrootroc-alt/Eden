export const CARD_TYPES = [
  { key: "note", label: "Notitie" },
  { key: "doc", label: "Document" },
  { key: "table", label: "Tabel" },
  { key: "link", label: "Link" },
  { key: "image", label: "Afbeelding" },
  { key: "pdf", label: "PDF" },
] as const;
export type CardTypeKey = (typeof CARD_TYPES)[number]["key"];

export const TEMPLATES: Record<string, { description: string; note: string; columns: string[] }> = {
  "Leeg board": { description: "Drie kolommen om mee te beginnen.", note: "", columns: ["Te doen", "Bezig", "Klaar"] },
  "Content-ideeën": { description: "Van los idee naar gepubliceerde post.", note: "Hier bewaar je ruwe ideeën voor posts. Schrijf ze op zoals ze in je opkomen, polijsten doen we later.", columns: ["Ideeën", "Uitwerken", "Klaar om te posten"] },
  Hooks: { description: "Openingszinnen die werken.", note: "Verzamel hier hooks die je zelf gebruikt of ziet werken. Zet de beste in de laatste kolom.", columns: ["Nieuwe hooks", "Getest", "Winnaars"] },
  Projecten: { description: "Grotere dingen die je aan het bouwen bent.", note: "Eén kaart per project. Houd de kaart kort: wat is het doel en wat is de volgende stap?", columns: ["Backlog", "Bezig", "Afgerond"] },
};
