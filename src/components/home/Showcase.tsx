"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SHOWCASE, type Show } from "@/lib/showcase";
import { Icon } from "../Icon";
import { Roll } from "./Roll";
import { two, useDeck } from "./useDeck";

/** An aloe rosette in outline. The pack stands in front of it. */
const LEAVES = ["M298 560C120 520 40 430 4 292C130 356 236 450 306 560Z", "M302 560C480 520 560 430 596 292C470 356 364 450 294 560Z", "M292 560C180 470 104 330 76 150C196 268 286 410 312 560Z", "M308 560C420 470 496 330 524 150C404 268 314 410 288 560Z", "M288 560C222 420 190 250 186 74C262 210 314 390 316 560Z", "M312 560C378 420 410 250 414 74C338 210 286 390 284 560Z", "M282 560C250 400 254 200 300 20C346 200 350 400 318 560Z"];
const src = (name: string) => `/images/home/showcase/${name}.webp`;

function Decor({ kind }: { kind: Show["decor"] }) {
  return (
    <span aria-hidden="true" className="show-decor show-lean" data-kind={kind} style={{ "--k": -14 } as CSSProperties}>
      {kind === "aloe" ? <svg viewBox="0 0 600 580">{LEAVES.map((d) => <path key={d} d={d} />)}</svg>
        : kind === "rings" ? <svg viewBox="0 0 600 564"><circle cx="118" cy="150" r="74" /><circle cx="118" cy="150" r="52" /><circle cx="494" cy="408" r="92" /><circle cx="494" cy="408" r="66" /><circle cx="494" cy="408" r="40" /></svg>
          : <Image src={src(`d-${kind}`)} alt="" width={600} height={600} sizes="(min-width: 1024px) 560px, 88vw" loading="eager" draggable={false} />}
    </span>
  );
}

export function Showcase() {
  const root = useRef<HTMLElement>(null);
  const d = useDeck(root, SHOWCASE.length, 300);
  const [pick, setPick] = useState({ index: 0, spot: 0 });
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const lean = (x: number, y: number) => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => { stage.current?.style.setProperty("--px", x.toFixed(3)); stage.current?.style.setProperty("--py", y.toFixed(3)); });
  };
  const p = SHOWCASE[d.index];
  const at = pick.index === d.index ? pick.spot : 0;
  const spot = p.spots[at];
  const href = `/product/${p.slug}`;
  return (
    <section ref={root} aria-roledescription="carousel" aria-labelledby="showcase-title" className="showcase section" style={{ "--tone": p.tone, "--accent": p.accent } as CSSProperties} {...d.hold}>
      <h2 id="showcase-title" className="sr-only">Product showcase</h2>
      <div className="wrap">
        <div className="grid items-center gap-x-10 gap-y-5 lg:min-h-[31rem] md:grid-cols-2 lg:grid-cols-[4fr_5.4fr_3.1fr] xl:gap-x-14" aria-live={d.announce ? "polite" : "off"}>
          <div key={`t${d.index}`} className="show-copy md:max-lg:col-span-2">
            <h3 className="show-title text-[clamp(2.125rem,1.5rem+2.6vw,3.75rem)] leading-[1.05] max-md:min-h-[2.1em] lg:max-xl:text-[2.5rem]"><span><span>{p.name.split(" ").map((w, i) => <span key={i}>{i > 0 && " "}<span className="whitespace-nowrap">{w}</span></span>)}</span></span></h3>
            <div className="swap-in">
              <p className="mt-4 max-w-md text-lead text-ink/80 max-lg:min-h-[3.3em] max-[374px]:min-h-[4.95em] lg:mt-5" style={{ "--i": 2 } as CSSProperties}>{p.line}</p>
              <ul className="mt-5 hidden gap-2.5 lg:grid" style={{ "--i": 4 } as CSSProperties}>
                {p.facts.map((f) => <li key={f} className="flex items-center gap-3 font-semibold text-forest"><span aria-hidden="true" className="h-px w-6 bg-gold" />{f}</li>)}
              </ul>
              <div className="mt-8 hidden lg:block" style={{ "--i": 6 } as CSSProperties}><Link href={href} className="btn">Explore product<span className="sr-only">: {p.name}</span></Link></div>
            </div>
          </div>

          <div ref={stage} data-live data-dir={d.dir} className="show-stage" {...d.swipe} onPointerMove={(e) => { if (e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(); lean((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5); }} onPointerLeave={() => lean(0, 0)}>
            <span aria-hidden="true" className="show-ring show-lean" style={{ "--k": -6 } as CSSProperties}><span /></span>
            {SHOWCASE.map((s, i) => (
              <div key={s.slug} data-slide={i} className="show-layer" data-active={i === d.index} aria-hidden={i !== d.index} style={{ "--accent": s.accent } as CSSProperties}>
                {d.seen.has(i) && <>
                  <Decor kind={s.decor} />
                  <div className="show-pack" style={{ "--size": s.size, "--ratio": s.w / s.h } as CSSProperties}>
                    <span className="show-lean" style={{ "--k": 14 } as CSSProperties}><span className="show-float"><Image src={src(s.pack)} alt={s.alt} width={s.w} height={s.h} sizes={s.w > s.h ? "(min-width: 1024px) 560px, 88vw" : "(min-width: 1024px) 320px, 52vw"} quality={88} loading={i ? "eager" : "lazy"} draggable={false} /></span></span>
                    {i === d.index && s.spots.map((x, n) => (
                      <button key={x.title} type="button" className="hotspot" {...d.hover} style={{ left: `${x.x}%`, top: `${x.y}%` }} aria-pressed={n === at} aria-controls="showcase-note" aria-label={`${n + 1}: ${x.title}`} onClick={() => { setPick({ index: i, spot: n }); d.rest(); }}><span>{n + 1}</span></button>
                    ))}
                  </div>
                </>}
              </div>
            ))}
          </div>

          <div id="showcase-note" {...d.hover} className="show-note border-t-2 border-gold bg-ivory px-6 py-5" aria-live="polite">
            <p className="font-display text-xl text-[#7d5f2b]"><Roll value={String(at + 1)} /> <span className="text-base">of {p.spots.length}</span></p>
            <div key={`${d.index}-${at}`} className="swap-in">
              <h4 className="mt-2 font-display text-h3" style={{ "--i": 1 } as CSSProperties}>{spot.title}</h4>
              <p className="mt-2 text-ink/80 max-md:min-h-[4.95em] max-[374px]:min-h-[6.6em]" style={{ "--i": 2 } as CSSProperties}>{spot.text}</p>
            </div>
            <p key={`m${d.index}`} className="panel-in mt-4 hidden border-t border-line pt-4 text-[0.9375rem] md:block"><span className="block font-semibold text-forest">{p.label ?? "Made with"}</span>{p.made}</p>
          </div>
          <Link href={href} className="btn md:col-span-2 md:justify-self-start lg:hidden">Explore product<span className="sr-only">: {p.name}</span></Link>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-1 lg:mt-8 lg:flex-nowrap lg:gap-x-10">
          <p className="font-display text-xl text-forest lg:text-[1.75rem]" aria-hidden="true"><Roll value={two(d.index + 1)} /> <span className="text-base text-ink/75">/ {SHOWCASE.length}</span></p>
          <div className="order-3 flex w-full gap-1.5 max-[374px]:gap-1 lg:order-2 lg:w-auto lg:flex-1 lg:justify-center lg:gap-3">
            {SHOWCASE.map((s, i) => (
              <button key={s.slug} type="button" className="show-dot" aria-current={i === d.index || undefined} aria-label={`Show ${s.name}`} onClick={() => d.go(i)}>
                <span className="thumb"><Image src={src(s.pack)} alt="" width={s.w} height={s.h} sizes="64px" quality={80} draggable={false} /></span>
                <span aria-hidden="true">{i === d.index && <span key={d.index} className="show-progress" style={{ animationPlayState: d.running ? "running" : "paused" }} onAnimationEnd={() => d.go(d.index + 1, false)} />}</span>
              </button>
            ))}
          </div>
          <div className="order-2 ml-auto flex items-center gap-3 text-forest lg:order-3 lg:ml-0">
            <button type="button" className="icon-btn" onClick={() => d.step(-1)} aria-label="Previous showcase product"><Icon name="left" /></button>
            <button type="button" className="icon-btn motion-reduce:hidden" onClick={() => d.setPlaying(!d.playing)} aria-label={d.playing ? "Pause product showcase" : "Play product showcase"}><Icon name={d.playing ? "pause" : "play"} size={18} /></button>
            <button type="button" className="icon-btn" onClick={() => d.step(1)} aria-label="Next showcase product"><Icon name="right" /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
