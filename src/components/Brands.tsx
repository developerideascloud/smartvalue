"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HOME_BRANDS } from "@/lib/home";
import { Icon } from "./Icon";
import { Mask } from "./home/ui";

export function Brands() {
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const track = useRef<HTMLUListElement>(null);
  const still = paused || held;
  // Ease the belt to a stop and back, instead of freezing it.
  useEffect(() => {
    const anim = track.current?.getAnimations?.()[0];
    if (!anim) return;
    const from = anim.playbackRate, to = still ? 0 : 1, t0 = performance.now();
    let id = 0;
    const step = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 500));
      anim.updatePlaybackRate(from + (to - from) * p);
      if (p < 1) id = requestAnimationFrame(step);
    };
    if (from !== to) id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [still]);
  // Two copies per half so the loop never shows a gap on very wide screens.
  const row = [0, 1, 2, 3].flatMap((copy) => HOME_BRANDS.map((b) => ({ ...b, copy })));
  return (
    <section aria-labelledby="brands-title" data-still={still} className="border-b border-line bg-white py-7 lg:py-0">
      <div className="mx-auto grid max-w-[1920px] items-center gap-y-3 lg:grid-cols-[auto_minmax(0,1fr)]">
        <div className="flex items-center justify-between gap-x-6 px-[clamp(1.25rem,0.6rem+2.8vw,3.5rem)] lg:block lg:py-8 lg:pr-10 2xl:pl-[max(3.5rem,calc((100vw-1328px)/2))] min-[1920px]:pl-[296px]">
          <h2 id="brands-title" className="text-[clamp(1.5rem,1.25rem+0.9vw,2.125rem)] leading-tight"><Mask>Our brands</Mask></h2>
          <div className="flex items-center gap-4 lg:mt-2">
            <Link href="/brands" className="link py-1.5 text-[0.9375rem]">View all<span className="sr-only"> brands</span></Link>
            <button type="button" className="icon-btn text-forest motion-reduce:hidden" onClick={() => setPaused(!paused)} aria-label={paused ? "Play brand logos" : "Pause brand logos"}><Icon name={paused ? "play" : "pause"} size={16} /></button>
          </div>
        </div>
        <div className="marquee-hover fade-edges min-w-0 overflow-hidden" onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)} onPointerLeave={() => setHeld(false)}
          onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)} onBlur={() => setHeld(false)}>
          <ul ref={track} className="marquee items-center" style={{ "--dur": "64s" } as React.CSSProperties}>
            {row.map((b) => (
              <li key={`${b.src}-${b.copy}`} aria-hidden={b.copy > 0 || undefined}>
                <Link href={b.href} tabIndex={b.copy > 0 ? -1 : undefined} className="grid h-28 place-items-center px-7 md:px-11 lg:h-36">
                  <Image src={b.src} alt={b.name} width={b.w} height={b.h} sizes="240px" quality={88} className="brand-mark" style={{ height: `${b.size}px`, width: "auto", maxWidth: "none" }} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
