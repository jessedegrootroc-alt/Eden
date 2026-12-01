export type Question = {
  key: "niche" | "audience" | "goal" | "platforms" | "tone" | "hours";
  title: string;
  hint: string;
  kind: "text" | "single" | "multi";
  options?: string[];
  placeholder?: string;
};

export const QUESTIONS: Question[] = [
  { key: "niche", title: "Waar gaat je content over?", hint: "Een zin is genoeg. Bijvoorbeeld: webdesign voor freelancers.", kind: "text", placeholder: "Mijn content gaat over…" },
  { key: "audience", title: "Voor wie maak je het?", hint: "Hoe specifieker, hoe scherper je pijlers worden.", kind: "text", placeholder: "Mijn doelgroep is…" },
  { key: "goal", title: "Wat wil je ermee bereiken?", hint: "Kies wat nu het belangrijkst is.", kind: "single", options: ["Meer volgers", "Meer klanten", "Digitale producten verkopen", "Autoriteit opbouwen"] },
  { key: "platforms", title: "Waar post je?", hint: "Je mag er meer kiezen.", kind: "multi", options: ["X", "LinkedIn", "Instagram", "TikTok", "Threads", "YouTube", "Substack"] },
  { key: "tone", title: "Hoe klink je?", hint: "Dit bepaalt de invalshoek van je onderwerpen.", kind: "single", options: ["Praktisch en direct", "Warm en persoonlijk", "Prikkelend en eerlijk", "Speels en luchtig"] },
  { key: "hours", title: "Hoeveel tijd heb je per week?", hint: "We passen het aantal onderwerpen hierop aan.", kind: "single", options: ["Minder dan 2 uur", "2 tot 5 uur", "5 tot 10 uur", "Meer dan 10 uur"] },
];

export type Answers = { niche: string; audience: string; goal: string; platforms: string[]; tone: string; hours: string };
