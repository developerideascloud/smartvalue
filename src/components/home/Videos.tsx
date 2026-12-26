"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { VIDEO_PRODUCTS, type Mini } from "@/lib/discover";
import { VIDEO_TABS, type HomeVideo } from "@/lib/home";
import { Icon } from "../Icon";
import { Crossfade } from "./Crossfade";
import { Mask } from "./ui";

const Player = dynamic(() => import("./Player").then((m) => m.Player), { ssr: false });


/* Drawn by CSS: the button's name already speaks the length in words. */
const Time = ({ v }: { v: HomeVideo }) => <span data-time={v.time} aria-hidden="true" className="before:content-[attr(data-time)] absolute right-3 bottom-3 rounded-sm bg-evergreen/90 px-2 py-0.5 text-[0.8125rem] font-semibold text-ivory tabular-nums" />;
const spoken = (v: HomeVideo) => { const [m, s] = v.time.split(":").map(Number); return `${m ? `${m} min ` : ""}${s} sec`; };

export function Videos({ minis }: { minis: Record<string, Mini> }) {
  const [tab, setTab] = useState(0);
  const [playing, setPlaying] = useState<HomeVideo | null>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const rail = useRef<HTMLUListElement>(null);
  const group = VIDEO_TABS[tab];
  const [lead, ...rest] = group.items;
  const productsOf = (v: HomeVideo) => (VIDEO_PRODUCTS[v.id] ?? []).map((k) => minis[k]).filter(Boolean);
  const film = (v: HomeVideo) => ({ id: v.id, title: v.title, note: spoken(v), image: v.image });
  const every = VIDEO_TABS[0].items;
  /** Films from the same group first, then the rest. */
  const next = (v: HomeVideo) => [...every.filter((x) => x.group === v.group), ...every.filter((x) => x.group !== v.group)].filter((x) => x.id !== v.id).slice(0, 3).map(film);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    el.scrollLeft = 0;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => { ro.disconnect(); el.removeEventListener("scroll", update); };
  }, [tab]);
  const onKey = (e: React.KeyboardEvent) => {
    const L = VIDEO_TABS.length, to = { ArrowRight: tab + 1, ArrowLeft: tab - 1, Home: 0, End: L - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const n = (to + L) % L;
    setTab(n); tabs.current[n]?.focus();
  };
  const move = (d: number) => rail.current?.scrollBy({ left: d * rail.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section aria-labelledby="videos-title" className="on-dark section bg-evergreen text-ivory">
      <div className="wrap">
        <h2 id="videos-title" className="text-h2"><Mask>Watch SmartValue</Mask></h2>
        <div role="tablist" aria-label="Video categories" onKeyDown={onKey} className="rail -mx-5 mt-5 scroll-px-5 gap-x-6 px-5 md:mx-0 md:flex-wrap md:px-0">
          {VIDEO_TABS.map((g, i) => (
            <button key={g.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`v-${g.id}`} aria-selected={i === tab} aria-controls="v-panel" tabIndex={i === tab ? 0 : -1} onClick={() => setTab(i)}
              className={`relative min-h-12 font-semibold whitespace-nowrap transition-colors duration-200 after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:origin-left after:bg-gold after:transition-transform after:duration-300 ${i === tab ? "text-white after:scale-x-100" : "text-ivory/75 after:scale-x-0 hover:text-ivory"}`}>{g.title}</button>
          ))}
        </div>
        <div role="tabpanel" id="v-panel" aria-labelledby={`v-${group.id}`} className="mt-7">
          <div className="grid items-center gap-x-12 gap-y-6 lg:grid-cols-[8fr_4fr]">
            <button type="button" onClick={() => setPlaying(lead)} aria-label={`Play video: ${lead.title}, ${spoken(lead)}`} className="film relative block aspect-video w-full overflow-hidden rounded-sm bg-black">
              <Crossfade pic={{ id: lead.id, src: lead.image, w: 1280, h: 720 }} sizes="(min-width: 1440px) 875px, (min-width: 1024px) 62vw, 94vw" className="h-full w-full" />
              <span className="play absolute top-1/2 z-10 left-1/2 -mt-10 -ml-10 h-20 w-20 md:-mt-12 md:-ml-12 md:h-24 md:w-24"><Icon name="play" size={32} /></span>
              <Time v={lead} />
            </button>
            <div key={lead.id} className="swap-in lg:pb-2">
              <p className="font-semibold text-gold">{lead.group}</p>
              <h3 className="mt-2 text-[clamp(1.5rem,1.2rem+1.4vw,2.375rem)] leading-tight" style={{ "--i": 1 } as React.CSSProperties}>{lead.title}</h3>
              <p className="mt-3 text-ivory/80" style={{ "--i": 2 } as React.CSSProperties}>{spoken(lead)}, on YouTube</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2" style={{ "--i": 3 } as React.CSSProperties}>
                <button type="button" className="btn btn-ivory" aria-label={`Watch now: ${lead.title}`} onClick={() => setPlaying(lead)}><Icon name="play" size={16} />Watch now</button>
                {productsOf(lead)[0] && <Link href={`/product/${productsOf(lead)[0].slug}`} className="link py-2">Explore product</Link>}
              </div>
            </div>
          </div>
          {rest.length > 0 && (
            <div className="mt-10 border-t border-ivory/20 pt-8">
              <div className="mb-5 flex min-h-11 items-center justify-between gap-6">
                <h3 className="text-h3">{tab === 0 ? "More videos" : `More in ${group.title}`}</h3>
                {!(edge.start && edge.end) && (
                  <div className="flex gap-2">
                    <button type="button" className="icon-btn" disabled={edge.start} onClick={() => move(-1)} aria-label="Previous videos"><Icon name="left" /></button>
                    <button type="button" className="icon-btn" disabled={edge.end} onClick={() => move(1)} aria-label="Next videos"><Icon name="right" /></button>
                  </div>
                )}
              </div>
              <ul ref={rail} key={group.id} aria-label={`${group.title}: more videos`} className="rail swap-in -mr-5 gap-5 md:mr-0">
                {rest.map((v, i) => (
                  <li key={v.id} className="w-[76%] sm:w-[44%] lg:w-[calc((100%-60px)/4)]" style={{ "--i": Math.min(i, 4) } as React.CSSProperties}>
                    <button type="button" onClick={() => setPlaying(v)} aria-label={`Play video: ${v.title}, ${tab === 0 ? `${v.group}, ` : ""}${spoken(v)}`} className="film block w-full text-left">
                      <span className="relative block aspect-video overflow-hidden rounded-sm bg-black">
                        <Image src={v.image} alt="" fill sizes="(min-width: 1024px) 310px, (min-width: 640px) 44vw, 76vw" quality={80} className="object-cover" />
                        <span className="play absolute bottom-3 left-3 h-12 w-12"><Icon name="play" size={18} /></span>
                        <Time v={v} />
                      </span>
                      <span className="mt-3 block leading-snug font-semibold">{v.title}</span>{" "}
                      {tab === 0 && <span className="mt-1 block text-sm text-ivory/75">{v.group}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
      {playing && <Player film={film(playing)} products={productsOf(playing)} related={next(playing)} onFilm={(id) => setPlaying(every.find((v) => v.id === id)!)} onClose={() => setPlaying(null)} />}
    </section>
  );
}
