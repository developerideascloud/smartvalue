"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * All scroll motion for the site. GSAP is loaded after first paint, and only
 * elements still below the fold are hidden first, so nothing visible ever flickers.
 *   [data-reveal]   photograph wipes open once
 *   [data-parallax] photograph drifts inside its frame (desktop)
 *   [data-shelf]    awards settle onto their shelf
 *   [data-journey]  the gold line draws down the four steps
 */
export function Motion() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let revert = () => {};
    let dead = false;
    const start = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (dead) return;
      gsap.registerPlugin(ScrollTrigger);
      const below = (el: Element) => el.getBoundingClientRect().top > innerHeight * 0.95;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-reveal]").filter(below).forEach((el) => {
          gsap.fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power3.out", clearProps: "clipPath", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
        });
        gsap.utils.toArray<HTMLElement>("[data-shelf]").filter(below).forEach((el) => {
          gsap.from(el.querySelectorAll("img"), { y: -28, autoAlpha: 0, duration: 0.8, stagger: 0.07, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 80%", once: true } });
        });
        gsap.utils.toArray<HTMLElement>("[data-journey] .journey-line").forEach((el) => {
          gsap.fromTo(el, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: el.closest("[data-journey]"), start: "top 75%", end: "bottom 60%", scrub: 0.6 } });
        });
      });
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          gsap.fromTo(el, { yPercent: -5, scale: 1.1 }, { yPercent: 5, scale: 1.1, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
        });
      });
      revert = () => mm.revert();
    };
    const timer = setTimeout(() => void start(), 700);
    return () => { dead = true; clearTimeout(timer); revert(); };
  }, [path]);
  return null;
}
