"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { FeaturedItem } from "@/lib/discover";
import { rupees } from "@/lib/format";
import { Icon } from "../Icon";
import { Shot } from "./ProductBits";
import { Mask } from "./ui";

const QuickView = dynamic(() => import("./ProductDialogs").then((m) => m.QuickView), { ssr: false });
const Compare = dynamic(() => import("./ProductDialogs").then((m) => m.Compare), { ssr: false });
const MAX = 3;

export function Featured({ items }: { items: FeaturedItem[] }) {
  const [view, setView] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);
  const [edge, setEdge] = useState({ start: true, end: false });
  const rail = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => { ro.disconnect(); el.removeEventListener("scroll", update); };
  }, []);
  const move = (d: number) => rail.current?.scrollBy({ left: d * rail.current.clientWidth * 0.75, behavior: "smooth" });
  const toggle = (slug: string) => setPicked((p) => (p.includes(slug) ? p.filter((s) => s !== slug) : p.length < MAX ? [...p, slug] : p));
  const chosen = picked.map((s) => items.find((i) => i.slug === s)!);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h2 id="featured-title" className="text-h2"><Mask>Explore products</Mask></h2>
        <div className="flex items-center gap-5 text-forest">
          <Link href="/products" className="link py-2">View all products</Link>
          <div className="hidden gap-2 sm:flex">
            <button type="button" className="icon-btn" disabled={edge.start} onClick={() => move(-1)} aria-label="Previous products"><Icon name="left" /></button>
            <button type="button" className="icon-btn" disabled={edge.end} onClick={() => move(1)} aria-label="Next products"><Icon name="right" /></button>
          </div>
        </div>
      </div>
      <ul ref={rail} className="rail -mx-5 mt-7 scroll-px-5 gap-x-4 px-5 pb-1 md:mx-0 md:scroll-px-0 md:gap-x-6 md:px-0" aria-label="Featured products">
        {items.map((p) => {
          const on = picked.includes(p.slug);
          return (
            <li key={p.slug} className="flex w-[68%] flex-col sm:w-[42%] md:w-[31%] lg:w-[calc((100%-72px)/4)]">
              <Link href={`/product/${p.slug}`} className="group block">
                <Shot src={p.image} sizes="(min-width: 1440px) 315px, (min-width: 1024px) 23vw, (min-width: 640px) 42vw, 68vw" />
                <span className="mt-4 line-clamp-2 min-h-[2.7em] leading-snug font-semibold">{p.name}</span>
              </Link>
              <p className="mt-1 min-h-[2.9em] text-sm text-muted">{p.line}</p>
              <p className="mt-2 flex items-baseline justify-between gap-3 text-muted"><span>MRP <span className="font-display text-xl text-ink">{rupees(p.price)}</span></span><span className="text-sm">{p.pack}</span></p>
              <p className="min-h-[1.6em] text-sm text-muted">{p.listPrice && <>Price list: <span className="font-semibold text-ink tabular-nums">{rupees(p.listPrice)}</span></>}</p>
              <div className="mt-auto flex items-center gap-2 pt-3">
                <button type="button" className="btn btn-quiet flex-1 px-3" onClick={() => setView(p.slug)} aria-label={`Quick view: ${p.name}`}>Quick view</button>
                <label className="compare" data-off={!on && picked.length >= MAX}><input type="checkbox" checked={on} disabled={!on && picked.length >= MAX} onChange={() => toggle(p.slug)} aria-label={`Compare ${p.name}`} /><span aria-hidden="true">Compare</span></label>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="compare-bar" data-on={picked.length > 0} role="status">
        {picked.length > 0 && (
          <>
            <p className="font-semibold">{picked.length} of {MAX} chosen{picked.length < 2 && <span className="font-normal text-muted">, add one more to compare</span>}</p>
            <div className="ml-auto flex items-center gap-5"><button type="button" className="link min-h-11 text-forest" onClick={() => setPicked([])}>Clear</button><button type="button" className="btn" disabled={picked.length < 2} onClick={() => setComparing(true)}>Compare products</button></div>
          </>
        )}
      </div>
      {view && <QuickView items={items} slug={view} onSlug={setView} onClose={() => setView(null)} />}
      {comparing && <Compare items={chosen} onClose={() => setComparing(false)} />}
    </div>
  );
}
