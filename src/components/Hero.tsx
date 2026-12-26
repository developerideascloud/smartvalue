"use client";
import { getImageProps } from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { SLIDES, type Slide } from "@/lib/site";
import { two, useDeck } from "./home/useDeck";
import { Icon } from "./Icon";

function BannerArt({ slide, first }: { slide: Slide; first: boolean }) {
  const common = { alt: slide.alt, quality: 88, sizes: "100vw" };
  const { props: { srcSet: wide } } = getImageProps({ ...common, src: slide.image, width: 1600, height: slide.h });
  const { props: { srcSet: small, ...rest } } = getImageProps({ ...common, src: slide.phone, width: 1220, height: 1423, loading: "eager", fetchPriority: first ? "high" : "auto" });
  return (
    <picture>
      <source media="(min-width: 560px)" srcSet={wide} sizes="100vw" width={1600} height={slide.h} />
      <source srcSet={small} sizes="100vw" width={1220} height={1423} />
      <img {...rest} alt={slide.alt} loading="eager" className="hero-art h-full w-full object-cover" draggable={false} />
    </picture>
  );
}

/** Four supplied banners. Each one is a single link; nothing is printed over the artwork. */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const d = useDeck(root, SLIDES.length, 2500);
  return (
    <section ref={root} aria-roledescription="carousel" aria-label="SmartValue product ranges" {...d.hold}>
      <div className="hero-stage" data-dir={d.dir} {...d.swipe}>
        {SLIDES.map((s, i) => (
          <div key={s.id} data-slide={i} className="hero-slide" data-active={i === d.index} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${SLIDES.length}`} aria-hidden={i !== d.index}>
            {d.seen.has(i) && <Link href={s.href} tabIndex={i === d.index ? 0 : -1} className="block h-full" draggable={false}><BannerArt slide={s} first={i === 0} /></Link>}
          </div>
        ))}
      </div>
      <div className="on-dark bg-evergreen text-ivory">
        <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-1 py-2.5 md:flex-nowrap md:py-3">
          <p className="font-display text-lg md:order-1 md:text-[1.75rem] md:leading-none" aria-hidden="true"><span key={d.index} className="hero-swap inline-block align-bottom"><span className="block">{two(d.index + 1)}</span></span> <span className="text-base text-ivory/75">/ {two(SLIDES.length)}</span></p>
          <div className="order-3 grid w-full grid-cols-4 gap-2 md:order-2 md:w-auto md:flex-1 md:gap-5 lg:mx-6">
            {SLIDES.map((s, i) => (
              <button key={s.id} type="button" className="hero-tab" aria-current={i === d.index || undefined} aria-label={`Show banner ${i + 1}: ${s.label}`} onClick={() => d.go(i)}>
                <span aria-hidden="true" className="hero-track">{i === d.index && <span key={d.index} className="hero-progress" style={{ animationPlayState: d.running ? "running" : "paused" }} onAnimationEnd={() => d.go(d.index + 1, false)} />}</span>
                <span className="truncate">{s.label}</span>
              </button>
            ))}
          </div>
          <div className="order-2 ml-auto flex items-center gap-3 md:order-3">
            <button type="button" className="icon-btn" onClick={() => d.step(-1)} aria-label="Previous slide"><Icon name="left" /></button>
            <button type="button" className="icon-btn motion-reduce:hidden" onClick={() => d.setPlaying(!d.playing)} aria-label={d.playing ? "Pause slideshow" : "Play slideshow"}><Icon name={d.playing ? "pause" : "play"} size={18} /></button>
            <button type="button" className="icon-btn" onClick={() => d.step(1)} aria-label="Next slide"><Icon name="right" /></button>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">{d.announce ? `Banner ${d.index + 1} of ${SLIDES.length}: ${SLIDES[d.index].label}` : ""}</p>
      </div>
    </section>
  );
}
