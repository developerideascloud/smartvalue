"use client";
import Link from "next/link";
import type { FeaturedItem } from "@/lib/discover";
import { rupees } from "@/lib/format";
import { CONTACT } from "@/lib/site";
import { Dialog } from "../Dialog";
import { Icon } from "../Icon";
import { MiniCard, Shot } from "./ProductBits";

const Close = ({ label }: { label: string }) => <button type="button" autoFocus data-close aria-label={label} className="grid h-12 w-12 flex-none place-items-center"><Icon name="close" size={24} /></button>;
const FACTS = [["Brand range", "category"], ["Made with", "made"], ["Pack", "pack"], ["How to use", "use"], ["Product code", "sku"]] as const;

export function QuickView({ items, slug, onSlug, onClose }: { items: FeaturedItem[]; slug: string; onSlug: (s: string) => void; onClose: () => void }) {
  const at = items.findIndex((i) => i.slug === slug), p = items[at];
  const step = (d: number) => onSlug(items[(at + d + items.length) % items.length].slug);
  return (
    <Dialog label={`Quick view: ${p.name}`} onClose={onClose} exit={200} className="sheet w-[min(96vw,1040px)] max-h-[92dvh] overflow-y-auto rounded-sm bg-ivory text-ink">
      <div className="sticky top-0 z-10 flex items-center gap-1 border-b border-line bg-ivory py-1 pr-1 pl-5">
        <p className="mr-auto font-semibold tabular-nums">Product {at + 1} of {items.length}</p>
        <button type="button" onClick={() => step(-1)} aria-label="Previous product" className="grid h-12 w-11 place-items-center"><Icon name="left" /></button>
        <button type="button" onClick={() => step(1)} aria-label="Next product" className="grid h-12 w-11 place-items-center"><Icon name="right" /></button>
        <Close label="Close quick view" />
      </div>
      <div key={p.slug} className="grid gap-x-10 gap-y-6 p-5 md:grid-cols-[5fr_6fr] md:p-8">
        <Shot src={p.image} alt={p.name} sizes="(min-width: 768px) 430px, 90vw" className="self-start" />
        <div className="swap-in">
          <h3 className="text-[clamp(1.5rem,1.25rem+1vw,2.125rem)] leading-tight">{p.name}</h3>
          <p className="mt-2 text-muted" style={{ "--i": 1 } as React.CSSProperties}>{p.line}</p>
          <p className="mt-4" style={{ "--i": 1 } as React.CSSProperties}>MRP <span className="ml-1 font-display text-3xl">{rupees(p.price)}</span> <span className="text-sm text-muted">inclusive of all taxes</span></p>
          {p.listPrice && <p className="mt-1 text-sm text-muted">The official price list shows <span className="font-semibold text-ink">{rupees(p.listPrice)}</span>. Confirm the price with Smart Care on {CONTACT.tollFree}.</p>}
          <dl className="mt-5 border-t border-line" style={{ "--i": 2 } as React.CSSProperties}>
            {FACTS.map(([label, key]) => <div key={key} className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-line py-2.5"><dt className="text-sm text-muted">{label}</dt><dd>{p[key]}</dd></div>)}
          </dl>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3" style={{ "--i": 3 } as React.CSSProperties}><Link href={`/product/${p.slug}`} className="btn">View product</Link><Link href={p.href} className="link py-2">More in {p.category}</Link></div>
        </div>
        {p.related.length > 0 && (
          <div className="border-t border-line pt-5 md:col-span-2">
            <h4 className="font-display text-h3">Related products</h4>
            <ul className="mt-4 grid gap-4 sm:grid-cols-3">{p.related.map((r) => <li key={r.slug}><MiniCard p={r} /></li>)}</ul>
          </div>
        )}
      </div>
    </Dialog>
  );
}

export function Compare({ items, onClose }: { items: FeaturedItem[]; onClose: () => void }) {
  return (
    <Dialog label="Compare products" onClose={onClose} exit={200} className="sheet w-[min(96vw,1040px)] max-h-[92dvh] overflow-y-auto rounded-sm bg-ivory text-ink">
      <div className="sticky top-0 z-10 flex items-center border-b border-line bg-ivory py-1 pr-1 pl-5"><p className="mr-auto font-display text-xl">Compare products</p><Close label="Close comparison" /></div>
      <div className="overflow-x-auto p-5 md:p-8" tabIndex={0} role="region" aria-label="Comparison table">
        <table className="w-full table-fixed border-collapse text-left text-[0.9375rem]" style={{ minWidth: 130 + items.length * 170 }}>
          <caption className="sr-only">Product comparison</caption>
          <colgroup><col style={{ width: 118 }} />{items.map((p) => <col key={p.slug} />)}</colgroup>
          <thead><tr className="align-top"><td />{items.map((p) => <th key={p.slug} scope="col" className="px-3 pb-4 font-semibold"><Shot src={p.image} sizes="260px" /><span className="mt-3 block leading-snug">{p.name}</span></th>)}</tr></thead>
          <tbody>
            {([["MRP", (p: FeaturedItem) => (p.listPrice ? `${rupees(p.price)} (price list ${rupees(p.listPrice)})` : rupees(p.price))], ...FACTS.map(([l, k]) => [l, (p: FeaturedItem) => p[k]] as const)] as const).map(([label, get]) => (
              <tr key={label} className="border-t border-line align-top"><th scope="row" className="py-3 pr-3 text-sm font-normal text-muted">{label}</th>{items.map((p) => <td key={p.slug} className="px-3 py-3 [overflow-wrap:anywhere]">{get(p)}</td>)}</tr>
            ))}
            <tr className="border-t border-line"><td />{items.map((p) => <td key={p.slug} className="px-3 py-4"><Link href={`/product/${p.slug}`} className="link inline-block py-2" aria-label={`View ${p.name}`}>View product</Link></td>)}</tr>
          </tbody>
        </table>
      </div>
    </Dialog>
  );
}
