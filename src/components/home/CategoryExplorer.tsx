"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CATEGORY_ACCENT } from "@/lib/home";
import { RANGES, RANGE_PHOTO } from "@/lib/discover";
import { categoryHref } from "@/lib/site";
import { Crossfade } from "./Crossfade";
import { Arrow, Mask } from "./ui";

const photo = (slug: string) => ({ id: slug, src: `/images/home/range/${slug}.webp`, w: 1500, h: 1240, ...RANGE_PHOTO[slug] });

export function CategoryExplorer({ counts, total }: { counts: Record<string, number>; total: number }) {
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0);
  const [at, setAt] = useState(0);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  useEffect(() => () => { clearTimeout(wait.current); cancelAnimationFrame(frame.current); }, []);

  const pick = (i: number) => { clearTimeout(wait.current); setActive(i); };
  const intent = (i: number) => { clearTimeout(wait.current); wait.current = setTimeout(() => setActive(i), 130); };
  const lean = (x: number, y: number) => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => { stage.current?.style.setProperty("--px", x.toFixed(3)); stage.current?.style.setProperty("--py", y.toFixed(3)); });
  };
  const c = RANGES[shown];
  return (
    <section aria-labelledby="categories-title" className="explorer section" style={{ "--accent": CATEGORY_ACCENT[RANGES[active].slug] } as CSSProperties}>
      <div className="wrap">
        {/* Desktop: a numbered index and one large photograph */}
        <div className="hidden gap-14 lg:grid lg:grid-cols-[42fr_58fr] xl:gap-16">
          <div className="flex flex-col">
            <h2 id="categories-title" className="text-h2"><Mask>Product categories</Mask></h2>
            <ol className="relative mt-7 border-t border-line" onPointerLeave={() => clearTimeout(wait.current)}>
              <span aria-hidden="true" className="range-mark" style={{ transform: `translateY(${active * 100}%)` }} />
              {RANGES.map((r, i) => (
                <li key={r.slug} className="border-b border-line">
                  <Link href={categoryHref(r.slug)} className="range group" data-active={i === active}
                    onPointerEnter={(e) => e.pointerType === "mouse" && intent(i)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && pick(i)}
                    onClick={(e) => { if (i !== active && !(e.nativeEvent instanceof PointerEvent && e.nativeEvent.pointerType === "mouse") && e.detail > 0) { e.preventDefault(); pick(i); } }}>
                    <span aria-hidden="true" className="w-9 flex-none font-display text-[#7d5f2b] tabular-nums">{`0${i + 1}`}</span>
                    <span className="range-name">{r.name}</span>
                    <span className="ml-auto text-sm whitespace-nowrap text-muted tabular-nums">{counts[r.slug]} products</span>
                    <Arrow className="inline-grid text-forest" />
                  </Link>
                </li>
              ))}
            </ol>
            <Link href="/products" className="btn mt-8 self-start" data-magnetic>View all {total} products</Link>
          </div>
          <div ref={stage} className="range-stage" onPointerMove={(e) => { if (e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(); lean((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5); }} onPointerLeave={() => lean(0, 0)}>
            <span aria-hidden="true" className="range-frame" />
            <Crossfade pic={photo(RANGES[active].slug)} sizes="(min-width: 1440px) 780px, 56vw" className="range-photo" onShown={(id) => setShown(RANGES.findIndex((r) => r.slug === id))} />
            <div className="range-caption">
              <div key={c.slug} className="swap-in">
                <p className="font-display text-[clamp(1.5rem,2.1vw,2.125rem)] leading-tight">{c.name}</p>
                <p className="mt-1 text-muted" style={{ "--i": 1 } as CSSProperties}>{counts[c.slug]} products</p>
              </div>
              <Link href={categoryHref(c.slug)} className="btn mt-5" aria-label={`Explore collection: ${c.name}`}>Explore collection</Link>
            </div>
          </div>
        </div>

        {/* Phones and tablets: swipe through the same eight photographs */}
        <div className="lg:hidden">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-h2">Product categories</h2>
            <p className="flex-none pb-1.5 text-sm font-semibold text-forest tabular-nums" aria-hidden="true">{at + 1} of {RANGES.length}</p>
          </div>
          <ul className="rail -mx-5 mt-6 scroll-px-5 gap-4 px-5 pb-1" aria-label="Product categories, swipe for more"
            onScroll={(e) => { const el = e.currentTarget, step = (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft; const end = el.scrollLeft + el.clientWidth > el.scrollWidth - 8; setAt(end ? RANGES.length - 1 : Math.min(RANGES.length - 1, Math.round(el.scrollLeft / step))); }}>
            {RANGES.map((r) => (
              <li key={r.slug} className="w-[82%] max-w-[420px] sm:w-[46%]">
                <Link href={categoryHref(r.slug)} className="block" style={{ "--accent": CATEGORY_ACCENT[r.slug] } as CSSProperties}>
                  <span className="block aspect-[6/5] overflow-hidden rounded-sm bg-beige"><Image src={`/images/home/range/${r.slug}.webp`} alt="" width={1500} height={1240} sizes="(min-width: 640px) 46vw, 82vw" quality={80} className="h-full w-full object-cover" /></span>
                  <span className="mt-0 block h-[3px] w-full bg-(--accent)" />
                  <span className="mt-3 block font-display text-[1.375rem] leading-tight">{r.name}</span>
                  <span className="mt-1 flex min-h-11 items-center justify-between gap-2 text-[0.9375rem] whitespace-nowrap min-[360px]:text-base"><span className="text-muted">{counts[r.slug]} products</span><span className="link">Explore collection</span></span>
                </Link>
              </li>
            ))}
          </ul>
          <span aria-hidden="true" className="mt-4 block h-0.5 bg-line"><span className="block h-full origin-left bg-gold transition-transform duration-300" style={{ transform: `scaleX(${(at + 1) / RANGES.length})` }} /></span>
          <Link href="/products" className="btn mt-7 w-full sm:w-auto">View all {total} products</Link>
        </div>
      </div>
    </section>
  );
}
