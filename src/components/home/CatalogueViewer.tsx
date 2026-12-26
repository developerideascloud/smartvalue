"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CATALOGUE } from "@/lib/discover";
import { categoryHref } from "@/lib/site";
import { Dialog } from "../Dialog";
import { Icon } from "../Icon";
import { Crossfade } from "./Crossfade";

const N = CATALOGUE.pages;
const src = (n: number) => `/catalogue/${String(n).padStart(2, "0")}.webp`;
const partOf = (n: number) => CATALOGUE.parts.findLast((p) => p.from <= n)!;

/** Page images of the official PDF, so nothing larger than the pages on screen is downloaded. */
export function CatalogueViewer({ start, onClose }: { start: number; onClose: () => void }) {
  const [page, setPage] = useState(start);
  const [zoom, setZoom] = useState(1);
  const [spread, setSpread] = useState(() => matchMedia("(min-width: 1000px) and (min-aspect-ratio: 5/4)").matches);
  const down = useRef<number | null>(null);
  const board = useRef<HTMLDivElement>(null);
  // In a spread the cover stands alone, then 2–3, 4–5 …
  const left = spread && page > 1 ? page - (page % 2) : page;
  const both = spread && left > 1 && left < N;
  const go = (n: number) => { setPage(Math.min(N, Math.max(1, n))); board.current?.scrollTo({ top: 0, left: 0 }); };
  const next = () => go(both ? left + 2 : left + 1), back = () => go(spread ? left - 1 : left - 1);
  const last = (both ? left + 1 : left) >= N;
  useEffect(() => {
    const mq = matchMedia("(min-width: 1000px) and (min-aspect-ratio: 5/4)");
    const on = () => setSpread(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => { for (const n of both ? [left + 2, left + 3] : [left + 1]) if (n <= N) new window.Image().src = src(n); }, [left, both]);
  const part = partOf(left);
  const leaves = both ? [left, left + 1] : [left];
  return (
    <Dialog label="SmartValue product catalogue" onClose={onClose} exit={200} className="on-dark sheet viewer bg-evergreen text-ivory">
      <div className="flex h-full flex-col" onKeyDown={(e) => { if ((e.target as Element).matches("select, input")) return; if (e.key === "ArrowRight") { e.preventDefault(); next(); } if (e.key === "ArrowLeft") { e.preventDefault(); back(); } }}>
        <div className="flex items-center gap-2 py-1.5 pr-1.5 pl-4 md:pl-6">
          <label className="mr-auto min-w-0"><span className="sr-only">Catalogue section</span>
            <select value={part.from} onChange={(e) => go(Number(e.target.value))} className="h-11 w-full max-w-[14rem] rounded-sm border border-ivory/40 bg-evergreen px-3 font-semibold text-ivory">{CATALOGUE.parts.map((p) => <option key={p.from} value={p.from}>{p.title}</option>)}</select>
          </label>
          {part.slug && <Link href={categoryHref(part.slug)} className="link mr-3 hidden py-2 md:block">Shop {part.title}</Link>}
          <button type="button" onClick={() => setZoom((z) => (z === 1 ? 1.75 : 1))} aria-pressed={zoom > 1} className="min-h-11 px-3 font-semibold">{zoom > 1 ? "Fit page" : "Zoom in"}</button>
          <a href={CATALOGUE.pdf} target="_blank" rel="noopener" aria-label="Download catalogue PDF, 34 MB" className="grid h-11 w-11 place-items-center"><Icon name="file" size={20} /></a>
          <button type="button" autoFocus data-close aria-label="Close catalogue" className="grid h-11 w-11 place-items-center"><Icon name="close" size={24} /></button>
        </div>
        <div ref={board} className="board" tabIndex={0} role="group" aria-label={`Catalogue ${both ? `pages ${left} and ${left + 1}` : `page ${left}`}, ${part.title}`} data-zoom={zoom > 1}
          onPointerDown={(e) => { down.current = zoom === 1 ? e.clientX : null; }} onPointerCancel={() => { down.current = null; }}
          onPointerUp={(e) => { const d = down.current === null ? 0 : e.clientX - down.current; down.current = null; if (Math.abs(d) > 45) { if (d < 0) next(); else back(); } }} onDragStart={(e) => e.preventDefault()}>
          <div className="book" style={{ "--n": leaves.length, "--zoom": zoom } as React.CSSProperties}>
            {leaves.map((n, i) => <Crossfade key={i} pic={{ id: String(n), src: src(n), w: 1360, h: 1923, alt: `Catalogue page ${n}, ${partOf(n).title}` }} sizes="60vw" plain className="leaf" />)}
          </div>
        </div>
        <div className="flex items-center gap-4 px-4 py-3 md:px-6">
          <button type="button" className="icon-btn" onClick={back} disabled={left === 1} aria-label="Previous page"><Icon name="left" /></button>
          <input type="range" min={1} max={N} value={page} onChange={(e) => go(Number(e.target.value))} aria-label="Go to page" aria-valuetext={`Page ${page} of ${N}`} className="pager" />
          <p className="flex-none text-sm font-semibold tabular-nums" role="status">{both ? `${left}–${left + 1}` : left} of {N}</p>
          <button type="button" className="icon-btn" onClick={next} disabled={last} aria-label="Next page"><Icon name="right" /></button>
        </div>
      </div>
    </Dialog>
  );
}
