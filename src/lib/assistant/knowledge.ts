import "server-only";
import faqs from "@content/faqs.json";
import facts from "@content/product-facts.json";
import { OFFICES } from "../branches";
import { getProducts, pages, type Product } from "../content";
import { matchPrices, otherPrice, priceRows, type ListRow } from "../prices";
import { CATEGORIES } from "../site";
import type { Both, Faq, Fresh, Knowledge, Passage, ProductInfo } from "./types";

/** The only site this file ever reads, and only the pages named below. No address typed by a visitor is ever fetched. */
const ORIGIN = (() => {
  const u = new URL(process.env.SMARTVALUE_SOURCE_URL || "https://smartvalue.biz");
  if (u.protocol !== "https:" || !/^(www\.)?smartvalue\.biz$/.test(u.hostname)) throw new Error("SMARTVALUE_SOURCE_URL must be https://smartvalue.biz");
  return u.origin;
})();
const PASSAGE_PAGES = ["about-us", "sales-and-marketing-strategy", "how-to-get-associated", "rewards-and-recognition", "faq", "awards", "media-coverage", "events", "trips", "csr-activity", "download-center", "privacy-policy", "disclaimer", "whats-hot"];
const WATCHED = [...PASSAGE_PAGES, "contact", "offers", "training-schedule", "products-price-list"];
/** The live site carries injected gambling text in places, so anything that smells of it is dropped. */
const SPAM = /casino|kasino|betting|slots?\b|jackpot|gambl|poker|казино/i;
const SNAPSHOT = faqs[0].verified;
const MINUTE = 60_000;

const cache = new Map<string, { at: number; value: unknown }>();
const waiting = new Map<string, Promise<unknown>>();
export const clearKnowledge = () => cache.clear();
/** Remembers a live read for a while, shares one request between callers, and reports failure instead of throwing. */
async function read<T>(key: string, ttl: number, load: () => Promise<T>): Promise<{ value: T; at: number } | null> {
  const hit = cache.get(key) as { at: number; value: T } | undefined;
  if (hit && Date.now() - hit.at < ttl) return hit;
  const job = waiting.get(key) as Promise<T> | undefined ?? load().finally(() => waiting.delete(key));
  waiting.set(key, job);
  try { const entry = { at: Date.now(), value: await job }; cache.set(key, entry); return entry; } catch { return null; }
}
async function api<T>(path: string): Promise<T> {
  const res = await fetch(`${ORIGIN}/wp-json${path}`, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(7000), headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(String(res.status));
  return res.json() as Promise<T>;
}
const ENTITY: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " ", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", hellip: "…" };
const plain = (html: string) => html.replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, " ").replace(/<\/(p|div|li|h\d|tr)>/gi, ". ").replace(/<[^>]+>/g, " ")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&(\w+);/g, (m, n) => ENTITY[n] ?? m).replace(/\s+/g, " ").replace(/(\s*\.\s*){2,}/g, ". ").trim();
const tables = (html: string) => [...html.matchAll(/<table[\s\S]*?<\/table>/gi)].map(([t]) => [...t.matchAll(/<tr[\s\S]*?<\/tr>/gi)].map(([r]) => [...r.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => plain(c[1]).replace(/\s*\.\s*$/, ""))).filter((r) => r.length));

type Raw = { slug: string; modified: string; content: { rendered: string } };
/** When each page last changed on the live site. This is how a change is noticed without reading every page. */
const modified = () => read("modified", 15 * MINUTE, async () => {
  const list = await api<{ slug: string; modified: string }[]>(`/wp/v2/pages?per_page=100&slug=${WATCHED.join(",")}&_fields=slug,modified`);
  return Object.fromEntries(list.map((p) => [p.slug, p.modified])) as Record<string, string>;
});
const livePage = (slug: string, ttl: number) => read(`page:${slug}`, ttl, async () => {
  const [p] = await api<Raw[]>(`/wp/v2/pages?slug=${slug}&_fields=slug,modified,content`);
  if (!p || SPAM.test(p.content.rendered)) throw new Error("unusable page");
  return p;
});

const pack = (name: string) => name.match(/set of \d+/i) ? `${name.match(/\d+\s*(?:gms?|g)\b/i)?.[0].replace(/\s*(gms?|g)$/i, " g") ?? ""}, set of ${name.match(/set of (\d+)/i)![1]}`.replace(/^, /, "")
  : name.match(/(\d+(?:\.\d+)?)\s*(ml|kg|gms?|grms?|g)\b/i)?.slice(1, 3).join(" ").replace(/\s(gr?ms?|g)$/i, " g").replace(/ml$/i, "ml").replace(/kg$/i, "kg")
  ?? name.match(/(\d+)\s*(capsules?|tablets?)/i)?.slice(1, 3).join(" ").toLowerCase().replace(/(capsule|tablet)$/, "$1s")
  ?? (name.match(/[–-]\s*(\d{2,3})$/) ? `${name.match(/(\d{2,3})$/)![1]} ${/capsule/i.test(name) ? "capsules" : "tablets"}` : "");
type Fact = { slugs: string[]; line: Both; made?: Both; use?: Both };
const factOf = new Map((facts as Fact[]).flatMap((f) => f.slugs.map((s) => [s, f] as const)));
const titled = (s: string) => s.replace(/^(NOURISH|NURTURE|NATURALS)\b/, (m) => m[0] + m.slice(1).toLowerCase()).replace(/\s*[-–]\s*(?=\d)/g, " ").replace(/^(\w+) [–-] /, "$1 ").replace(/\.$/, "").replace(/\s+/g, " ").trim();

async function products(): Promise<Fresh<ProductInfo[]>> {
  const [store, list, base] = await Promise.all([
    read("prices", 5 * MINUTE, async () => {
      const pagesOf = await Promise.all([1, 2].map((n) => api<{ id: number; prices: { price: string; currency_minor_unit: number } }[]>(`/wc/store/v1/products?per_page=100&page=${n}`)));
      return new Map(pagesOf.flat().map((p) => [p.id, Number(p.prices.price) / 10 ** p.prices.currency_minor_unit]));
    }),
    livePage("products-price-list", 10 * MINUTE), getProducts(),
  ]);
  const items: Product[] = store ? base.map((p) => ({ ...p, price: store.value.get(p.id) || p.price })) : base;
  const snapshot = priceRows(pages["products-price-list"].blocks);
  const fresh = list ? tables(list.value.content.rendered).flat().filter((r) => r.length >= 3 && !/code/i.test(r[0])).map((r): ListRow => ({ code: r[0], name: r[1], price: Number(r[2].replace(/[^\d.]/g, "")) })).filter((r) => r.price > 0) : [];
  // A redesign of the live table must not wipe out the list.
  const rows = fresh.length > snapshot.length / 2 ? fresh : snapshot;
  const { bySlug, only } = matchPrices(items, rows);
  const value: ProductInfo[] = items.map((p) => {
    const f = factOf.get(p.slug);
    return { id: p.slug, name: titled(p.name), sku: p.sku, price: p.price, listPrice: otherPrice(p.price, bySlug.get(p.slug)), pack: pack(p.name), image: p.images[0] ?? null, category: CATEGORIES.find((c) => p.categories.includes(c.slug))?.name ?? "", href: `/product/${p.slug}`, source: `${ORIGIN}/product/${p.slug}/`, listOnly: false, line: f?.line ?? null, made: f?.made ?? null, use: f?.use ?? null };
  });
  for (const r of only) value.push({ id: r.code, name: titled(r.name), sku: r.code, price: r.price, listPrice: null, pack: pack(r.name), image: null, category: /^ED/.test(r.code) ? "Educational Books and DVDs" : /^BS/.test(r.code) ? "BSM" : "", href: "/products-price-list", source: `${ORIGIN}/products-price-list/`, listOnly: true, line: null, made: null, use: null });
  return { value, live: !!store, checked: store ? new Date(store.at).toISOString() : SNAPSHOT };
}

async function offers(): ReturnType<Knowledge["offers"]> {
  const p = await livePage("offers", 5 * MINUTE);
  const saved = pages.offers.blocks.flatMap((b) => (b.t === "table" ? [b.rows.map((r) => r.map((c) => c.x))] : []));
  const live = p ? tables(p.value.content.rendered) : [];
  const use = live.length ? live : saved;
  const value = use.map((rows) => ({
    title: rows[0].length === 1 ? rows[0][0] : "Combos",
    rows: rows.flatMap((r) => { const at = r.findIndex((c) => /^CMB\d+/.test(c)); const n = Number(r.at(-1)?.replace(/[^\d.]/g, "")); return at >= 0 && n ? [{ code: r[at], name: r[at + 1], price: `₹${n.toLocaleString("en-IN")}` }] : []; }),
  })).filter((g) => g.rows.length);
  return { value, live: live.length > 0, checked: live.length ? new Date(p!.at).toISOString() : SNAPSHOT };
}

const MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
async function training(): ReturnType<Knowledge["training"]> {
  const p = await livePage("training-schedule", 5 * MINUTE);
  const tag = p?.value.content.rendered.match(/<img[^>]+>/i)?.[0];
  const saved = pages["training-schedule"].blocks.find((b) => b.t === "img");
  const src = tag?.match(/\ssrc="([^"]+)"/)?.[1] ?? (p ? undefined : saved?.src);
  const checked = p ? new Date(p.at).toISOString() : SNAPSHOT;
  if (!src?.startsWith(`${ORIGIN}/wp-content/uploads/`)) return { value: null, checked, live: !!p };
  // The calendar is an image; its dates are only in the file name, such as 1st-dec-14-dec-2026.
  const d = src.toLowerCase().match(/(\d{1,2})(?:st|nd|rd|th)?-([a-z]{3})[a-z]*-(?:to-)?(\d{1,2})(?:st|nd|rd|th)?-([a-z]{3})[a-z]*-(\d{4})/);
  const iso = (dd: string, m: string, y: number) => (MONTHS.includes(m) ? `${y}-${String(MONTHS.indexOf(m) + 1).padStart(2, "0")}-${dd.padStart(2, "0")}` : null);
  const to = d ? iso(d[3], d[4], Number(d[5])) : null, from = d ? iso(d[1], d[2], Number(d[5]) - (MONTHS.indexOf(d[2]) > MONTHS.indexOf(d[4]) ? 1 : 0)) : null;
  return { value: { src, alt: tag?.match(/\salt="([^"]*)"/)?.[1] ?? "", from, to }, checked, live: !!p };
}

const PATH: Record<string, string> = Object.fromEntries(["sales-and-marketing-strategy", "how-to-get-associated", "rewards-and-recognition"].map((s) => [s, `/smart-opportunity/${s}/`]));
const cut = (slug: string, title: string, sections: string[], checked: string): Passage[] => {
  const url = `https://smartvalue.biz${PATH[slug] ?? `/${slug}/`}`;
  return sections.flatMap((s) => {
    const parts: string[] = [""];
    for (const sentence of s.match(/[^.!?]+[.!?]*\s*/g) ?? []) { if ((parts.at(-1)! + sentence).length > 700) parts.push(""); parts[parts.length - 1] += sentence; }
    return parts.map((x) => x.trim()).filter((x) => x.length > 40 && !SPAM.test(x)).map((text) => ({ page: slug, title, text, url, checked }));
  });
};
const saved: Record<string, Passage[]> = Object.fromEntries(PASSAGE_PAGES.map((slug) => {
  const sections: string[] = [];
  for (const b of pages[slug]?.blocks ?? []) {
    const x = b.t === "h" || b.t === "p" ? plain(b.x) : b.t === "list" ? b.items.map(plain).join(". ") : "";
    if (!x) continue;
    if (b.t === "h" || !sections.length) sections.push(`${x}${/[.!?]$/.test(x) ? "" : "."}`); else sections[sections.length - 1] += ` ${x}`;
  }
  return [slug, cut(slug, pages[slug]?.title ?? slug, sections, SNAPSHOT)];
}));
async function passages() {
  const now = await modified();
  const changed = PASSAGE_PAGES.filter((s) => now?.value[s] && now.value[s] !== pages[s]?.modified);
  // Only pages that changed since the snapshot are read again.
  const live = await Promise.all(changed.map(async (s) => { const p = await livePage(s, 60 * MINUTE); return [s, p ? cut(s, pages[s]?.title ?? s, [plain(p.value.content.rendered)], new Date(p.at).toISOString()) : null] as const; }));
  const fresh = new Map(live);
  return PASSAGE_PAGES.flatMap((s) => fresh.get(s) ?? saved[s]);
}

export const knowledge: Knowledge = {
  faqs: faqs as Faq[], offices: OFFICES, categories: CATEGORIES.map(({ slug, name }) => ({ slug, name })),
  products, offers, training, passages, now: Date.now,
  contactChanged: async () => { const m = await modified(); return !!m?.value.contact && m.value.contact !== pages.contact.modified; },
};
