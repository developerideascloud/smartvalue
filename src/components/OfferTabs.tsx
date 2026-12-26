"use client";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LINKS, OFFERS, isActive } from "@/lib/site";
import { Icon } from "./Icon";
import { Crossfade } from "./home/Crossfade";
import { Roll } from "./home/Roll";
import { Mask } from "./home/ui";

type Offer = (typeof OFFERS)[number];
/** Same photographs at their full original size. */
const FULL: Record<string, { src: string; w: number; h: number }> = {
  events: { src: "/images/home/world/kolkata-audience.webp", w: 2560, h: 1707 }, trips: { src: "/images/home/world/dubai-2024.webp", w: 2016, h: 1512 },
};
const day = (iso: string) => new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(iso));

/** Counts to the end date printed on the official offer. Rendered only in the browser, only while the offer runs. */
function Countdown({ ends }: { ends: string }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Date.parse(ends) - Date.now()));
    const first = setTimeout(tick), id = setInterval(tick, 1000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, [ends]);
  const s = Math.floor((left ?? 0) / 1000);
  const parts = [[Math.floor(s / 86400), "days"], [Math.floor(s / 3600) % 24, "hours"], [Math.floor(s / 60) % 60, "min"], [s % 60, "sec"]] as const;
  return (
    <div role="timer" aria-label={`Time left until ${day(ends)}`} className="mt-6 grid max-w-sm grid-cols-4 border-y border-line py-3">
      {parts.map(([n, unit]) => <div key={unit} className="flex flex-col"><span className="font-display text-[1.75rem] leading-tight text-forest tabular-nums">{left === null ? "–" : <Roll value={String(n).padStart(2, "0")} />}</span><span className="text-sm text-muted">{unit}</span></div>)}
    </div>
  );
}

export function OfferTabs() {
  const [items, setItems] = useState<readonly Offer[]>(OFFERS);
  const [id, setId] = useState<string>(OFFERS[0].id);
  const [ink, setInk] = useState({ x: 0, w: 0 });
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    const t = setTimeout(() => {
      const live = OFFERS.filter((o) => !("campaign" in o) || isActive(o.campaign));
      if (live.length !== OFFERS.length) { setItems(live); setId((v) => live.some((o) => o.id === v) ? v : live[0].id); }
    });
    return () => clearTimeout(t);
  }, []);
  const index = Math.max(0, items.findIndex((o) => o.id === id));
  const o = items[index];
  useLayoutEffect(() => {
    const el = tabs.current[index];
    if (!el) return;
    const measure = () => setInk({ x: el.offsetLeft, w: el.offsetWidth });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [index, items]);
  const show = (n: number) => { const to = (n + items.length) % items.length; setId(items[to].id); return to; };
  const onKey = (e: React.KeyboardEvent) => {
    const to = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: items.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    tabs.current[show(to)]?.focus();
  };
  const campaign = "campaign" in o ? o.campaign : null;
  const pic = FULL[o.id] ?? { src: o.image, w: o.w, h: o.h, ground: "ground" in o ? o.ground : undefined };
  return (
    <section aria-labelledby="offers-title" className="section">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-b border-line">
          <h2 id="offers-title" className="pb-5 text-h2"><Mask>Offers and events</Mask></h2>
          <div role="tablist" aria-label="Offers and events" onKeyDown={onKey} className="rail relative -mx-5 scroll-px-5 max-w-[100vw] gap-1 px-5 sm:mx-0 sm:px-0">
            {items.map((t, i) => (
              <button key={t.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`tab-${t.id}`} aria-selected={t.id === o.id} aria-controls="offer-panel" tabIndex={t.id === o.id ? 0 : -1} onClick={() => setId(t.id)}
                className={`min-h-12 px-4 font-semibold whitespace-nowrap transition-colors duration-200 ${t.id === o.id ? "text-ink" : "text-muted hover:text-ink"}`}>{t.label}</button>
            ))}
            <span aria-hidden="true" className="tab-ink pointer-events-none absolute bottom-0 left-0 h-[3px] w-[100px] bg-brand" style={{ transform: `translateX(${ink.x}px) scaleX(${ink.w / 100})` }} />
          </div>
        </div>
        <div role="tabpanel" id="offer-panel" aria-labelledby={`tab-${o.id}`} className="mt-8 grid gap-8 lg:grid-cols-[8fr_4fr] lg:gap-14">
          <Link href={o.href} tabIndex={-1} aria-hidden="true" className="zoom relative block aspect-[1092/716] overflow-hidden rounded-sm bg-sage">
            <Crossfade pic={{ id: o.id, ...pic, contain: o.fit === "contain" }} sizes="(min-width: 1440px) 850px, (min-width: 1024px) 60vw, 94vw" className="h-full w-full" />
          </Link>
          <div className="flex flex-col">
            <div key={o.id} className="swap-in lg:my-auto">
              <h3 className="text-[clamp(1.75rem,1.35rem+1.5vw,2.625rem)] leading-tight">{o.title}</h3>
              <p className="mt-4 text-lead text-muted" style={{ "--i": 1 } as React.CSSProperties}>{o.text}</p>
              {campaign && (
                <div style={{ "--i": 2 } as React.CSSProperties}>
                  <p className="mt-5 font-semibold">{day(campaign.starts)} to {day(campaign.ends)}</p>
                  <Countdown ends={campaign.ends} />
                </div>
              )}
              <div className="mt-7 flex flex-wrap gap-3" style={{ "--i": 3 } as React.CSSProperties}>
                <Link href={o.href} className="btn">{o.cta}</Link>
                {campaign && <a href={LINKS.splPdf} target="_blank" rel="noopener" className="btn btn-quiet"><Icon name="file" size={18} />Offer PDF</a>}
              </div>
            </div>
            <div className="mt-8 flex items-center gap-4 text-forest">
              <div className="flex gap-2">
                <button type="button" className="icon-btn" onClick={() => show(index - 1)} aria-label="Previous offer or event"><Icon name="left" /></button>
                <button type="button" className="icon-btn" onClick={() => show(index + 1)} aria-label="Next offer or event"><Icon name="right" /></button>
              </div>
              <p className="text-sm font-semibold tabular-nums">{index + 1} of {items.length}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
