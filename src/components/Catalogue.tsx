"use client";
import Image from "next/image";
import Link from "next/link";
import { useDeferredValue, useSyncExternalStore, useState } from "react";
import type { ProductCard } from "@/lib/content";
import { rupees } from "@/lib/format";
import { CATEGORIES, categoryHref } from "@/lib/site";

export function ProductTile({ p, priority = false }: { p: ProductCard; priority?: boolean }) {
  return (
    <Link href={`/product/${p.slug}`} className="zoom group flex h-full flex-col">
      <span className="block aspect-square overflow-hidden rounded-sm bg-white">
        {p.image
          ? <Image src={p.image} alt="" width={440} height={440} sizes="(min-width: 1280px) 23vw, (min-width: 768px) 31vw, 46vw" quality={70} loading={priority ? "eager" : "lazy"} className="zoom-img h-full w-full object-contain" />
          : <span className="grid h-full place-items-center p-6 text-center text-muted">Photograph not available</span>}
      </span>
      <span className="mt-4 font-semibold leading-snug [overflow-wrap:anywhere] group-hover:text-forest">{p.name}</span>
      <span className="mt-1.5 text-muted">MRP <span className="font-semibold text-ink tabular-nums">{rupees(p.price)}</span></span>
    </Link>
  );
}

const SORTS = { newest: "Newest first", name: "Name, A to Z", low: "Price, low to high", high: "Price, high to low" } as const;
const PAGE = 24;
const noop = () => () => {};

export function Catalogue({ products, category }: { products: ProductCard[]; category?: string }) {
  const search = useSyncExternalStore(noop, () => window.location.search, () => "");
  const [brandChoice, setBrand] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<keyof typeof SORTS>("newest");
  const [shown, setShown] = useState(PAGE);
  const query = useDeferredValue(q).trim().toLowerCase();
  const brands = [...new Set(products.flatMap((p) => p.brand ?? []))].sort();
  const brand = brandChoice ?? new URLSearchParams(search).get("brand") ?? "";
  const hits = products
    .filter((p) => (!brand || p.brand === brand) && query.split(/\s+/).every((w) => `${p.name} ${p.sku}`.toLowerCase().includes(w)))
    .sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : 0);
  return (
    <div className="wrap grid grid-cols-1 gap-x-12 gap-y-8 py-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:py-14">
      <nav aria-label="Product categories" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <h2 className="mb-3 hidden text-xl lg:block">Categories</h2>
        <ul className="rail -mx-5 scroll-px-5 gap-2 px-5 lg:mx-0 lg:block lg:px-0">
          {[{ slug: "", name: "All products" }, ...CATEGORIES].map((c) => {
            const on = (category ?? "") === c.slug;
            return (
              <li key={c.slug}>
                <Link href={c.slug ? categoryHref(c.slug) : "/products"} aria-current={on ? "page" : undefined}
                  className={`flex min-h-11 items-center rounded-sm border px-4 whitespace-nowrap lg:border-0 lg:border-l-2 lg:rounded-none lg:whitespace-normal ${on ? "border-forest bg-forest font-semibold text-white lg:border-brand lg:bg-transparent lg:text-ink" : "border-line text-muted hover:text-ink"}`}>{c.name}</Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="min-w-0">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[1fr_200px_210px]">
          <label className="sm:col-span-2 xl:col-span-1"><span className="mb-1.5 block text-sm font-semibold">Search</span><input type="search" className="field" placeholder="Product name or code" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <label><span className="mb-1.5 block text-sm font-semibold">Brand</span>
            <select className="field" value={brand} onChange={(e) => setBrand(e.target.value)} disabled={!brands.length}>
              <option value="">All brands</option>{brands.map((b) => <option key={b}>{b}</option>)}
            </select>
          </label>
          <label><span className="mb-1.5 block text-sm font-semibold">Sort by</span>
            <select className="field" value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)}>{Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </label>
        </div>
        <p className="mt-5 text-sm text-muted" role="status">{hits.length} {hits.length === 1 ? "product" : "products"}. All prices are MRP, inclusive of all taxes.</p>
        {hits.length ? (
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">{hits.slice(0, shown).map((p, i) => <li key={p.slug}><ProductTile p={p} priority={i < 4} /></li>)}</ul>
        ) : (
          <div className="mt-6 border-t border-line py-14">
            <p className="font-display text-2xl">No products match these filters</p>
            <button type="button" className="btn mt-5" onClick={() => { setQ(""); setBrand(""); }}>Clear filters</button>
          </div>
        )}
        {hits.length > shown && <button type="button" className="btn btn-quiet mt-10 w-full sm:w-auto" onClick={() => setShown(shown + PAGE)}>Show more products ({hits.length - shown} left)</button>}
      </div>
    </div>
  );
}
