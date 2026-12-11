const RULES: [string, RegExp][] = [
  ["Business", /business|startup|founder|revenue|sales|marketing|ondernem/i],
  ["Productiviteit", /productiv|focus|habit|routine|workflow|time/i],
  ["Zelfontwikkeling", /self|mindset|growth|learn|leren|reading|book/i],
  ["Gezondheid", /health|sleep|fitness|nutrition|gezond/i],
  ["Schrijven", /writ|newsletter|copy|thread|hook|content/i],
  ["Design", /design|brand|ux|ui\b|typograph/i],
  ["Tech & AI", /\bai\b|code|software|dev|tech|llm/i],
];

export function autoTags(text: string): string[] {
  const hits = RULES.filter(([, re]) => re.test(text)).map(([name]) => name);
  return hits.length ? hits.slice(0, 3) : ["Inspiratie"];
}

export function sourceFromHost(host: string): string {
  const h = host.replace(/^www\./, "");
  if (/^(x|twitter)\.com$/.test(h)) return "x";
  if (h.endsWith("linkedin.com")) return "linkedin";
  if (h.endsWith("youtube.com") || h === "youtu.be") return "youtube";
  if (h.endsWith("instagram.com")) return "instagram";
  if (h.endsWith("threads.net") || h.endsWith("threads.com")) return "threads";
  if (h.endsWith("tiktok.com")) return "tiktok";
  if (h.endsWith("substack.com")) return "substack";
  return "web";
}
