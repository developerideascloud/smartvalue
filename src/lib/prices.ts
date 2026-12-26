/** Matches store products to rows of the official price list, by exact name and pack size. */
export type ListRow = { code: string; name: string; price: number };
type Item = { slug: string; name: string; sku: string; price: number };

/** Rows whose wording differs from the store page but which are the same product and pack. */
const SAME: Record<string, string> = {
  "nourish-karela-jamun-juice-1000-ml": "HENOU00334", "nourish-karela-jamun-juice-500-ml": "HENOU00335", "nourish-women-care": "HENOU00311", "ayurvedic-diabetic-care-tablets": "HENOU00310",
  "nourish-liver-care-tablets": "HENOU00308", "nourish-multifiber": "HENOU00322", "cough-and-cold-syrup": "HENOU00339", "nourish-vitamin-b-complex-tablets": "HENOU00307", "nourish-quick-relief-roll-on": "HENOU00340",
  "nourish-multivitamin-and-minerals-60-capsules": "HENOU00293", "nurture-moisturising-lotion-with-spf-15-100ml": "PENUR00171", "nourish-noni-gold-plus": "HENOU00329", "nourish-green-coffee-extracts-60-capsules": "HENOU00290",
};
const NOISE = /^(nourish|nurture|naturals|smartvalue|smart|value|new|capsules?|tablets?|nos|with|and|of|the|for|as|size|set)$/;

/** "500 ml", "1 Kg", "1 litre" → { "500ml" }, { "1000g" }, { "1000ml" } */
export const sizesIn = (text: string) => [...text.toLowerCase().matchAll(/(\d+(?:\.\d+)?)\s*(ml|litres?|liters?|ltr|l|kgs?|gms?|grms?|grams?|g)\b/g)].map(([, n, u]) =>
  u === "ml" ? `${Number(n)}ml` : u.startsWith("l") ? `${Number(n) * 1000}ml` : u.startsWith("k") ? `${Number(n) * 1000}g` : `${Number(n)}g`);
export const nameKey = (name: string) => {
  const s = name.toLowerCase().replace(/&/g, " ").replace(/(\d)\.(?=\d)/g, "$1_").replace(/[–\-.,()+]/g, " ").replace(/_/g, ".").replace(/aloe\s*vera/g, "aloevera");
  const words = s.replace(/(\d+(?:\.\d+)?)\s*(ml|kgs?|gms?|grms?|grams?|g)\b/g, " ").split(/\s+/).filter((t) => t && !NOISE.test(t));
  return [...new Set([...words, ...sizesIn(s)])].sort().join(" ");
};
type Table = { t: string; rows?: { x: string }[][] };
export const priceRows = (blocks: Table[]): ListRow[] => blocks.flatMap((b) => (b.t === "table" ? b.rows ?? [] : []))
  .filter((r) => r.length >= 3 && !/code/i.test(r[0].x))
  .map((r) => ({ code: r[0].x.trim(), name: r[1].x.trim(), price: Number(r[2].x.replace(/[^\d.]/g, "")) })).filter((r) => r.price > 0);

export function matchPrices(products: Item[], rows: ListRow[]) {
  const singles = rows.filter((r) => !r.code.startsWith("CMB"));
  const byKey = new Map(singles.map((r) => [nameKey(r.name), r])), byCode = new Map(singles.map((r) => [r.code, r]));
  const bySlug = new Map<string, ListRow>();
  for (const p of products) {
    const coded = byCode.get(p.sku);
    // The same code can sit on two pack sizes. A price only counts for the exact pack.
    const row = byKey.get(nameKey(p.name)) ?? byCode.get(SAME[p.slug]) ?? (coded && sizesIn(coded.name).join() === sizesIn(p.name).join() ? coded : undefined);
    if (row) bySlug.set(p.slug, row);
  }
  const used = new Set([...bySlug.values()].map((r) => r.code));
  return { bySlug, only: singles.filter((r) => !used.has(r.code)) };
}
/** The price list figure, only when it differs from the store page. */
export const otherPrice = (price: number, row?: ListRow) => (row && row.price !== price ? row.price : null);
