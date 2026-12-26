"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HOME_AWARDS } from "@/lib/home";
import { Icon } from "../Icon";
import { Roll } from "./Roll";
import { Mask } from "./ui";

const Dialog = dynamic(() => import("../Dialog").then((m) => m.Dialog), { ssr: false });
const N = HOME_AWARDS.length;
/** One award in the light, the rest in the dark. State follows the award's own id, because several awards share a year. */
export function Awards() {
  const [id, setId] = useState<string>(HOME_AWARDS[0].src);
  const [zoom, setZoom] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const [byUser, setByUser] = useState(false);
  const root = useRef<HTMLElement>(null);
  const down = useRef<number | null>(null);
  const swiped = useRef(false);
  const active = HOME_AWARDS.findIndex((a) => a.src === id);
  const a = HOME_AWARDS[active];
  const go = (d: number, user = true) => { setId(HOME_AWARDS[(active + d + N) % N].src); setByUser(user); };

  useEffect(() => {
    const t = setTimeout(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false); });
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    if (root.current) io.observe(root.current);
    return () => { clearTimeout(t); io.disconnect(); };
  }, []);
  const running = playing && !held && seen && !zoom;
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => { if (document.hidden) return; setId(HOME_AWARDS[(active + 1) % N].src); setByUser(false); }, 5000);
    return () => clearTimeout(t);
  }, [running, active]);

  return (
    <section ref={root} aria-labelledby="awards-title" className="section relative overflow-hidden bg-beige" aria-roledescription="carousel"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)} onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
      onKeyDown={(e) => { if (zoom) return; if (e.key === "ArrowRight") { e.preventDefault(); go(1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); } }}>
      <div className="wrap grid gap-x-10 gap-y-6 lg:grid-cols-[4fr_8fr] lg:grid-rows-[auto_1fr] lg:gap-y-0">
        <h2 id="awards-title" className="text-h2"><Mask>Awards and recognition</Mask></h2>
        <div className="relative z-10 order-1 lg:order-none lg:col-start-1 lg:self-end lg:pb-[34px]">
          <div className="min-h-[11rem] lg:min-h-[15rem] lg:pt-8" aria-live={byUser ? "polite" : "off"} aria-atomic="true">
            <p className="font-display text-[clamp(2.75rem,2rem+2.6vw,4.5rem)] text-[#7d5f2b]"><Roll value={a.year} /></p>
            <div key={id} className="award-text">
              <h3 className="mt-3 text-[clamp(1.375rem,1.15rem+0.9vw,1.875rem)] leading-tight">{a.title}</h3>
              <p className="mt-3 max-w-sm text-ink/80">{a.text}</p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-4 text-forest">
            <div className="flex gap-2">
              <button type="button" className="icon-btn" onClick={() => go(-1)} aria-label="Previous award"><Icon name="left" /></button>
              <button type="button" className="icon-btn" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause awards" : "Play awards"}><Icon name={playing ? "pause" : "play"} size={18} /></button>
              <button type="button" className="icon-btn" onClick={() => go(1)} aria-label="Next award"><Icon name="right" /></button>
            </div>
            <p className="text-sm font-semibold tabular-nums">{active + 1} of {N}</p>
            <Link href="/awards" className="link py-2">View all awards</Link>
          </div>
        </div>
        <div className="relative -mx-5 lg:col-start-2 lg:self-end lg:row-span-2 lg:row-start-1 lg:mx-0">
          <span aria-hidden="true" key={id} className="award-light" />
          <div className="award-stage relative overflow-hidden"
            onPointerDown={(e) => { down.current = e.clientX; swiped.current = false; }} onPointerCancel={() => { down.current = null; }}
            onPointerUp={(e) => { const d = down.current === null ? 0 : e.clientX - down.current; down.current = null; if (Math.abs(d) > 40) { swiped.current = true; go(d < 0 ? 1 : -1); } }}
            onDragStart={(e) => e.preventDefault()}>
            <div className="relative h-full">
              {HOME_AWARDS.map((x, i) => {
                let d = (i - active + N) % N;
                if (d > N / 2) d -= N;
                return (
                  <button key={x.src} type="button" className="exhibit" data-active={d === 0} data-far={Math.abs(d) > 1} tabIndex={d === 0 ? 0 : -1} aria-hidden={d !== 0}
                    aria-label={`Enlarge ${x.title}`} style={{ "--d": Math.max(-2, Math.min(2, d)), zIndex: 5 - Math.abs(d) } as React.CSSProperties}
                    onClick={() => { if (swiped.current) { swiped.current = false; return; } if (d === 0) setZoom(true); else go(d); }}>
                    <Image src={`/images/home/awards/${x.src}.webp`} alt="" width={x.w} height={x.h} sizes="(min-width: 1024px) 420px, 265px" quality={88} draggable={false} />
                  </button>
                );
              })}
            </div>
          </div>
          <span aria-hidden="true" data-rule className="absolute inset-x-0 bottom-[34px] block h-px bg-gold" />
        </div>
      </div>
      {zoom && (
        <Dialog label={a.title} onClose={() => setZoom(false)} className="w-[min(94vw,900px)] overflow-hidden rounded-sm bg-beige text-ink">
          <div className="flex items-center justify-between gap-4 border-b border-gold/60 py-1 pr-1 pl-5">
            <p className="font-display text-lg">{a.title}, {a.year}</p>
            <button type="button" autoFocus onClick={() => setZoom(false)} aria-label="Close award" className="grid h-12 w-12 flex-none place-items-center"><Icon name="close" size={24} /></button>
          </div>
          <div className="grid place-items-center p-5 md:p-8"><Image src={`/images/home/awards/${a.src}.webp`} alt={`${a.title} ${a.year}, received by SmartValue`} width={a.w} height={a.h} sizes="(min-width: 900px) 800px, 90vw" quality={88} className="h-auto max-h-[72vh] w-auto max-w-full object-contain" /></div>
        </Dialog>
      )}
    </section>
  );
}
