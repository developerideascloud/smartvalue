"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { HISTORY } from "@/lib/discover";
import { Crossfade } from "./Crossfade";
import { Roll } from "./Roll";
import { Mask } from "./ui";

const N = HISTORY.length;
/** A line that sways like a vine: node i sits at x = 22 or 58, y = 50 + 100i. */
const X = [22, 58, 22, 58, 22];
const VINE = `M22 0V50${X.slice(1).map((x, i) => `C${X[i]} ${100 * i + 100} ${x} ${100 * i + 100} ${x} ${100 * i + 150}`).join("")}V${N * 100}`;
const photo = (h: (typeof HISTORY)[number]) => ({ id: h.id, src: `/images/home/journey/${h.src}.webp`.replace("/journey/../", "/"), w: h.w, h: h.h, alt: h.alt, contain: "contain" in h });

export function BrandJourney() {
  const [active, setActive] = useState(0);
  const chosen = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    const el = root.current;
    const on = (e: Event) => { if (!chosen.current) setActive(Math.min(N - 1, Math.max(0, Math.floor((e as CustomEvent<number>).detail * N)))); };
    el?.addEventListener("stage", on);
    return () => el?.removeEventListener("stage", on);
  }, []);
  const pick = (i: number) => { chosen.current = true; setActive(i); };
  const onKey = (e: React.KeyboardEvent) => {
    const to = { ArrowDown: active + 1, ArrowRight: active + 1, ArrowUp: active - 1, ArrowLeft: active - 1, Home: 0, End: N - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const n = (to + N) % N;
    pick(n); tabs.current[n]?.focus();
  };
  const h = HISTORY[active];
  return (
    <div ref={root} className="mt-16 lg:mt-24">
      <h2 id="history-title" className="text-h2"><Mask>25 years, stage by stage</Mask></h2>
      {/* Desktop: a swaying line of years beside one large photograph */}
      <div className="mt-9 hidden gap-14 lg:grid lg:grid-cols-[4fr_8fr] xl:gap-20">
        <div className="relative" onKeyDown={onKey}>
          <svg aria-hidden="true" viewBox={`0 0 80 ${N * 100}`} preserveAspectRatio="none" className="vine"><path d={VINE} pathLength={1} className="stroke-line" /><path d={VINE} pathLength={1} data-draw="stage" className="vine-gold" /></svg>
          <div role="tablist" aria-orientation="vertical" aria-label="Brand journey stages" className="grid h-full" style={{ gridTemplateRows: `repeat(${N}, 1fr)` }}>
            {HISTORY.map((x, i) => (
              <button key={x.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`history-${x.id}`} aria-selected={i === active} aria-controls="history-panel" tabIndex={i === active ? 0 : -1} onClick={() => pick(i)} className="era">
                <span aria-hidden="true" className="era-node" style={{ left: X[i] }} />
                <span className="block font-display text-[clamp(1.5rem,2vw,2rem)] leading-none">{x.label}</span>
                <span className="mt-1.5 block text-muted">{x.year ?? "The beginning"}</span>
              </button>
            ))}
          </div>
        </div>
        <div role="tabpanel" id="history-panel" aria-labelledby={`history-${h.id}`} className="relative pb-24">
          <Crossfade pic={photo(h)} sizes="(min-width: 1440px) 850px, 60vw" className="aspect-[16/10] rounded-sm bg-beige" />
          <div className="history-note">
            {h.year ? <Roll value={h.year} className="font-display text-[clamp(2.75rem,4vw,4rem)] text-[#8a6a32]" /> : <p className="font-display text-[clamp(1.75rem,2.6vw,2.5rem)] leading-tight text-[#8a6a32]">The beginning</p>}
            <div key={h.id} className="swap-in"><h3 className="text-h3">{h.title}</h3><p className="mt-2 text-muted" style={{ "--i": 1 } as CSSProperties}>{h.text}</p></div>
          </div>
        </div>
      </div>
      {/* Phones and tablets: the same stages down one line, all open */}
      <div className="relative mt-8 lg:hidden">
        <span aria-hidden="true" className="absolute top-3 bottom-0 left-[5px] w-px bg-line"><span data-path="down" className="absolute inset-y-0 -left-px block w-[3px] bg-gold" /></span>
        <ol className="grid gap-10">
          {HISTORY.map((x) => {
            const p = photo(x);
            return (
              <li key={x.id} className="relative grid gap-x-7 pl-8 sm:grid-cols-[5fr_6fr] sm:items-center">
                <span aria-hidden="true" className="absolute top-2.5 left-0 h-[11px] w-[11px] rounded-full bg-gold" />
                <div><p className="font-display text-[1.75rem] leading-tight text-[#8a6a32]">{x.year ?? "The beginning"}</p><h3 className="mt-1 text-h3">{x.label}: {x.title.charAt(0).toLowerCase() + x.title.slice(1)}</h3><p className="mt-2 text-muted">{x.text}</p></div>
                <Image src={p.src} alt={x.alt} width={x.w} height={x.h} sizes="(min-width: 640px) 48vw, 84vw" quality={80} className={`mt-4 aspect-[2/1] w-full sm:aspect-[3/2] rounded-sm bg-beige sm:mt-0 ${p.contain ? "object-contain" : "object-cover"}`} />
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
