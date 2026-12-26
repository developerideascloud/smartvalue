"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import { STORIES, VIDEO_PRODUCTS, type Mini, type Story } from "@/lib/discover";
import { Icon } from "../Icon";
import { Crossfade } from "./Crossfade";
import { MiniCard } from "./ProductBits";
import { Mask } from "./ui";

const Player = dynamic(() => import("./Player").then((m) => m.Player), { ssr: false });
const film = (s: Story) => ({ id: s.id, title: s.title, note: s.role, image: `/images/home/stories/${s.id}.webp` });

export function Stories({ minis, stats }: { minis: Record<string, Mini>; stats: { value: number; label: string }[] }) {
  const [tab, setTab] = useState(0);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState<string | null>(null);
  const down = useRef<number | null>(null);
  const swiped = useRef(false);
  const group = STORIES[tab], N = group.items.length, s = group.items[at];
  const go = (n: number) => setAt((n + N) % N);
  const productsOf = (id: string) => (VIDEO_PRODUCTS[id] ?? []).map((k) => minis[k]).filter(Boolean);
  const open = playing ? group.items.find((x) => x.id === playing) : null;
  const swap = (i: number) => { setTab(i); setAt(0); };
  return (
    <section aria-labelledby="stories-title" className="section">
      <div className="wrap" onKeyDown={(e) => { if (playing || (e.target as Element).matches("[role=tab]")) return; if (e.key === "ArrowRight") { e.preventDefault(); go(at + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(at - 1); } }}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-b border-line">
          <h2 id="stories-title" className="pb-5 text-h2"><Mask>Customer stories</Mask></h2>
          <div role="tablist" aria-label="Whose stories" className="flex gap-6" onKeyDown={(e) => { if (/^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); const n = 1 - tab; swap(n); document.getElementById(`story-tab-${STORIES[n].id}`)?.focus(); } }}>
            {STORIES.map((g, i) => <button key={g.id} id={`story-tab-${g.id}`} type="button" role="tab" aria-selected={i === tab} aria-controls="story-panel" tabIndex={i === tab ? 0 : -1} onClick={() => swap(i)} className="ink-tab">{g.label}</button>)}
          </div>
        </div>
        <div role="tabpanel" id="story-panel" aria-labelledby={`story-tab-${group.id}`} className="mt-8 grid grid-cols-1 items-center gap-x-14 gap-y-7 lg:grid-cols-[7fr_5fr]">
          <button type="button" className="film relative block aspect-video w-full touch-pan-y overflow-hidden rounded-sm bg-beige" aria-label={`Play story: ${s.title}, ${s.role}`}
            onPointerDown={(e) => { down.current = e.clientX; swiped.current = false; }} onPointerCancel={() => { down.current = null; }}
            onPointerUp={(e) => { const d = down.current === null ? 0 : e.clientX - down.current; down.current = null; if (Math.abs(d) > 40) { swiped.current = true; go(at + (d < 0 ? 1 : -1)); } }} onDragStart={(e) => e.preventDefault()}
            onClick={() => { if (swiped.current) { swiped.current = false; return; } setPlaying(s.id); }}>
            <Crossfade pic={{ id: s.id, src: film(s).image, w: 1280, h: 720 }} sizes="(min-width: 1440px) 760px, (min-width: 1024px) 55vw, 94vw" className="h-full w-full" />
            <span className="play absolute top-1/2 left-1/2 z-10 -mt-8 -ml-8 h-16 w-16 md:-mt-10 md:-ml-10 md:h-20 md:w-20"><Icon name="play" size={26} /></span>
          </button>
          <div>
            <div key={s.id} className="swap-in lg:min-h-[13.5rem]" aria-live="polite">
              <p className="text-muted">{s.role}</p>
              <h3 className="mt-2 text-[clamp(1.75rem,1.35rem+1.6vw,2.75rem)] leading-tight" style={{ "--i": 1 } as React.CSSProperties}>{s.title}</h3>
              {productsOf(s.id)[0] && <div className="mt-5 max-w-sm" style={{ "--i": 2 } as React.CSSProperties}><MiniCard p={productsOf(s.id)[0]} note="Shown in this story" sizes="72px" /></div>}
              {tab === 1 && <p className="mt-4 max-w-sm text-muted" style={{ "--i": 2 } as React.CSSProperties}>A SmartValue associate, in their own words.</p>}
            </div>
            <div className="mt-6 flex items-center gap-2 text-forest min-[360px]:gap-4">
              <button type="button" className="btn px-4 whitespace-nowrap min-[360px]:px-6" onClick={() => setPlaying(s.id)} aria-label={`Watch story: ${s.title}`}><Icon name="play" size={16} />Watch story</button>
              <button type="button" className="icon-btn" onClick={() => go(at - 1)} aria-label="Previous story"><Icon name="left" /></button>
              <button type="button" className="icon-btn" onClick={() => go(at + 1)} aria-label="Next story"><Icon name="right" /></button>
              <p className="text-sm font-semibold whitespace-nowrap tabular-nums">{at + 1} of {N}</p>
            </div>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-12 gap-y-5 border-t border-line pt-6">
          <dl className="flex flex-wrap gap-x-10 gap-y-3">{stats.map((x) => <div key={x.label} className="flex items-baseline gap-2.5"><dt className="order-2 text-muted">{x.label}</dt><dd className="font-display text-[2.125rem] leading-none text-forest"><span data-count={x.value}>{x.value}</span></dd></div>)}</dl>
          <p className="max-w-md text-sm text-muted">These are personal experiences, not a promise of results. <Link href="/testimonials" className="link inline-block py-1 text-ink">All testimonials</Link></p>
        </div>
      </div>
      {open && <Player film={film(open)} products={productsOf(open.id)} related={group.items.filter((x) => x.id !== open.id).slice(0, 3).map(film)} onFilm={(id) => { setPlaying(id); setAt(group.items.findIndex((x) => x.id === id)); }} onClose={() => setPlaying(null)} />}
    </section>
  );
}
