export const eur = (cents: number) =>
  new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(cents / 100);

export function slugify(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}
export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export type ProductRow = {
  id: string; title: string; slug: string; description: string; priceCents: number;
  status: "draft" | "published"; deliveryUrl: string; tone: string; sales: number;
};
