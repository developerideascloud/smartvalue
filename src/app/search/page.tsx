import type { Metadata } from "next";
import Link from "next/link";
import { ProductTile } from "@/components/Catalogue";
import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/PageHead";
import { getProducts, posts, toCard } from "@/lib/content";
import { plain } from "@/lib/format";
import { CATEGORIES, NAV, categoryHref } from "@/lib/site";

export const metadata: Metadata = { title: "Search", robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").slice(0, 80).trim();
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const match = (s: string) => words.length > 0 && words.every((w) => s.toLowerCase().includes(w));
  const products = (await getProducts()).filter((p) => match(`${p.name} ${p.sku} ${p.summary} ${p.blocks.map((b) => b.t === "p" ? plain(b.x) : "").join(" ")}`))
    .sort((a, b) => Number(match(b.name)) - Number(match(a.name)));
  const pages = [
    ...[...new Map(NAV.flatMap((n) => [n, ...(n.children ?? [])]).map((n) => [n.href, n.label])).entries()].map(([href, label]) => ({ href, label })),
    ...CATEGORIES.map((c) => ({ href: categoryHref(c.slug), label: c.name })),
    ...posts.map((p) => ({ href: `/${p.slug}`, label: p.title })),
  ].filter((x) => match(x.label));
  return (
    <>
      <PageHead title={q ? `Results for “${q}”` : "Search"}>
        <form action="/search" role="search" aria-label="Refine search" className="relative mt-7 max-w-xl">
          <label htmlFor="q-page" className="sr-only">Search products and articles</label>
          <input id="q-page" name="q" type="search" defaultValue={q} required className="field pr-12" placeholder="Search products and articles" />
          <button aria-label="Search" className="absolute inset-y-0 right-0 grid w-12 place-items-center"><Icon name="search" /></button>
        </form>
      </PageHead>
      <div className="wrap py-10 lg:py-14">
        {pages.length > 0 && <><h2 className="text-h3">Pages and articles</h2><ul className="mt-3 mb-10 grid gap-1">{pages.map((p) => <li key={p.href}><Link className="link inline-block py-1.5" href={p.href}>{p.label}</Link></li>)}</ul></>}
        {products.length > 0 && <><h2 className="text-h3">{products.length} {products.length === 1 ? "product" : "products"}</h2><ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">{products.map((p) => <li key={p.id}><ProductTile p={toCard(p)} /></li>)}</ul></>}
        {q && !products.length && !pages.length && <div><p className="font-display text-2xl">Nothing matches “{q}”</p><p className="mt-2 text-muted">Check the spelling, or try a product code such as HENOU00269.</p><Link href="/products" className="btn mt-6">Browse all products</Link></div>}
        {!q && <p className="text-muted">Type a product name, a code or a topic.</p>}
      </div>
    </>
  );
}
