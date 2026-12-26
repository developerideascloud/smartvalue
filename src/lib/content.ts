import "server-only";
import productsJson from "@content/products.json";
import pagesJson from "@content/pages.json";
import postsJson from "@content/posts.json";
import { matchPrices, otherPrice, priceRows } from "./prices";

export type GalleryItem = { src: string; thumb: string; alt: string };
export type Cell = { x: string; img?: string };
export type Block =
  | { t: "h"; l: number; x: string; href?: string }
  | { t: "p"; x: string }
  | { t: "list"; o: boolean; items: string[] }
  | { t: "table"; rows: Cell[][] }
  | { t: "gallery"; items: GalleryItem[] }
  | ({ t: "img" } & GalleryItem)
  | { t: "video"; id: string; title: string };
export type Product = {
  id: number; slug: string; name: string; sku: string; categories: string[]; price: number;
  images: string[]; summary: string; blocks: Block[]; brand: string | null;
};
export type Page = { title: string; modified: string; blocks: Block[] };
export type Post = { slug: string; title: string; date: string; category: string; image: string | null; excerpt: string; blocks: Block[] };

const BRAND_NAMES = ["Nourish", "Nurture", "Naturals", "Agroveera", "Agrolizer", "Smart Kavach"];
const brandOf = (name: string) => BRAND_NAMES.find((b) => name.toLowerCase().includes(b.toLowerCase())) ?? null;

const snapshot: Product[] = (productsJson as unknown as Omit<Product, "brand">[]).map((p) => ({ ...p, brand: brandOf(p.name) }));
export const pages = pagesJson as unknown as Record<string, Page>;
export const posts = postsJson as unknown as Post[];

/**
 * Products come from the reviewed snapshot; prices are refreshed hourly from the store API.
 * If the store can't be reached the snapshot price stands, so the catalogue never goes blank.
 */
export async function getProducts(): Promise<Product[]> {
  try {
    const lists = await Promise.all([1, 2].map(async (page) => {
      const res = await fetch(`https://smartvalue.biz/wp-json/wc/store/v1/products?per_page=100&page=${page}`, {
        next: { revalidate: 3600, tags: ["products"] }, signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(String(res.status));
      return (await res.json()) as { id: number; prices: { price: string; currency_minor_unit: number } }[];
    }));
    const live = new Map(lists.flat().map((p) => [p.id, Number(p.prices.price) / 10 ** p.prices.currency_minor_unit]));
    return snapshot.map((p) => ({ ...p, price: live.get(p.id) || p.price }));
  } catch {
    return snapshot;
  }
}

/** Slug → price in the official price list, for products where it differs from the store page. */
export function priceDifferences(products: Product[]) {
  const { bySlug } = matchPrices(products, priceRows(pages["products-price-list"].blocks));
  return Object.fromEntries(products.flatMap((p) => { const n = otherPrice(p.price, bySlug.get(p.slug)); return n ? [[p.slug, n]] : []; })) as Record<string, number>;
}

export const productSlugs = snapshot.map((p) => p.slug);

export type ProductCard = Pick<Product, "slug" | "name" | "categories" | "price" | "brand" | "sku"> & { image: string | null };
export const toCard = (p: Product): ProductCard => ({
  slug: p.slug, name: p.name, categories: p.categories, price: p.price, brand: p.brand, sku: p.sku, image: p.images[0] ?? null,
});
