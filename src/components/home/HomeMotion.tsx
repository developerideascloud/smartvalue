"use client";
import { useEffect } from "react";

/**
 * Scroll motion for the homepage. GSAP loads after first paint and only touches
 * elements that are still below the fold, so nothing visible flickers or shifts.
 * Each section has its own gesture:
 *   data-line       headings rise out of a mask
 *   data-unveil     photographs open from one edge (value: bottom | left | right)
 *   data-drift      photographs move at their own pace (value: distance in %)
 *   data-grid       children arrive in a stagger
 *   data-count      numbers count up
 *   data-rule       hairlines draw from the left
 *   data-magnetic   button leans towards the pointer
 *   data-draw       a line draws with the scroll and announces its progress (value: event name)
 *   data-depth      a layer travels at its own speed (value: distance in %)
 */
export function HomeMotion() {
  useEffect(() => {
    let dead = false;
    let undo = () => {};
    let t: ReturnType<typeof setTimeout>;
    // The stylesheet lets the browser skip sections far below the fold while the page loads. They are laid out here
    // one per frame, so no single step blocks a tap, and all of them are real before any position is measured.
    const layOut = async () => {
      for (const s of document.querySelectorAll<HTMLElement>(".home > section")) {
        if (dead) return;
        s.style.contentVisibility = "visible";
        await new Promise<void>((r) => { t = setTimeout(() => { void s.offsetHeight; t = setTimeout(r); }); });
      }
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { t = setTimeout(() => void layOut(), 700); return () => { dead = true; clearTimeout(t); }; }
    // Endless strips rest while they are off screen.
    const rest = new IntersectionObserver((es) => es.forEach((e) => e.target.toggleAttribute("data-rest", !e.isIntersecting)), { rootMargin: "80px" });
    document.querySelectorAll(".marquee").forEach((m) => rest.observe(m.parentElement!));
    document.querySelectorAll("[data-live]").forEach((m) => rest.observe(m));
    const start = async () => {
      await layOut();
      if (dead) return;
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (dead) return;
      gsap.registerPlugin(ScrollTrigger);
      const all = <T extends HTMLElement>(s: string) => gsap.utils.toArray<T>(`.home ${s}`);
      // Read every position once, before anything is written.
      const fold = innerHeight * 0.96;
      const below = (els: HTMLElement[]) => els.map((el) => [el, el.getBoundingClientRect().top] as const).filter(([, y]) => y > fold).map(([el]) => el);
      const lines = below(all("[data-line]")), veils = below(all("[data-unveil]")), grids = below(all("[data-grid]")), counts = below(all("[data-count]")), rules = below(all("[data-rule]"));
      const footer = document.querySelector<HTMLElement>("[data-footer]");
      const off: (() => void)[] = [];
      const mm = gsap.matchMedia();
      mm.add({ ok: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 1024px) and (pointer: fine)" }, (ctx) => {
        const { ok, wide } = ctx.conditions as { ok: boolean; wide: boolean };
        if (!ok) return;
        const once = (trigger: Element, start = "top 86%") => ({ trigger, start, once: true });
        lines.forEach((el) => gsap.from(el, { yPercent: 112, duration: 0.9, ease: "expo.out", clearProps: "transform", scrollTrigger: once(el.parentElement!, "top 90%") }));
        // A clip repaints the photo on every frame, so phones get a rise and fade the GPU can do alone.
        if (!wide) veils.forEach((el) => gsap.from(el, { opacity: 0, y: 28, duration: 0.8, ease: "power3.out", clearProps: "opacity,transform", scrollTrigger: once(el.parentElement!, "top 82%") }));
        else veils.forEach((el, i) => {
          const from = { bottom: "inset(100% 0% 0% 0%)", left: "inset(0% 100% 0% 0%)", right: "inset(0% 0% 0% 100%)" }[el.dataset.unveil!] ?? "inset(0% 0% 100% 0%)";
          gsap.fromTo(el, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, delay: wide ? (i % 2) * 0.12 : 0, ease: "power3.inOut", clearProps: "clipPath", scrollTrigger: once(el.parentElement!, "top 78%") });
        });
        // On phones each child reveals as it arrives; on desktop the row arrives together.
        grids.forEach((g) => {
          const kids = Array.from(g.children);
          gsap.set(kids, { opacity: 0, y: wide ? 44 : 20 });
          ScrollTrigger.batch(kids, { start: "top 92%", once: true, onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 0.75, stagger: 0.08, ease: "power3.out", clearProps: "opacity,transform" }) });
        });
        rules.forEach((el) => gsap.from(el, { scaleX: 0, transformOrigin: "left", duration: 0.9, ease: "power3.inOut", scrollTrigger: once(el, "top 94%") }));
        counts.forEach((el) => {
          const end = Number(el.dataset.count), n = { v: 0 };
          gsap.to(n, { v: end, duration: 1.4, ease: "power2.out", scrollTrigger: once(el, "top 90%"), onStart: () => { el.textContent = "0"; }, onUpdate: () => { el.textContent = String(Math.round(n.v)); } });
        });
        // Both paths are in the page; the hidden phone one measures as finished, so only the desktop one sets the stage.
        all("[data-path]").forEach((el) => {
          const down = el.dataset.path === "down";
          gsap.fromTo(el, { clipPath: down ? "inset(0% 0% 100% 0%)" : "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none",
            scrollTrigger: { trigger: el, start: down ? "top 72%" : "top 74%", end: down ? "bottom 60%" : "top -10%", scrub: 0.5, onUpdate: (s) => { if (!down) el.dispatchEvent(new CustomEvent("journey", { detail: s.progress, bubbles: true })); } } });
        });
        if (footer) gsap.from(footer.children, { y: 36, opacity: 0, duration: 0.8, stagger: 0.09, ease: "power3.out", clearProps: "opacity,transform", scrollTrigger: once(footer, "top 88%") });
        if (!wide) return;
        gsap.utils.toArray<SVGPathElement>(".home [data-draw]").forEach((el) => {
          gsap.fromTo(el, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: el.ownerSVGElement, start: "top 70%", end: "bottom 65%", scrub: 0.5, onUpdate: (s) => el.dispatchEvent(new CustomEvent(el.dataset.draw!, { detail: s.progress, bubbles: true })) } });
        });
        gsap.utils.toArray<HTMLElement>(".home [data-depth]").forEach((el) => {
          const d = Number(el.dataset.depth);
          gsap.fromTo(el, { yPercent: d }, { yPercent: -d, ease: "none", scrollTrigger: { trigger: el.closest("section"), start: "top bottom", end: "bottom top", scrub: 0.4 } });
        });
        all("[data-drift]").forEach((el) => {
          const d = Number(el.dataset.drift);
          gsap.fromTo(el, { yPercent: -d, scale: 1 + d / 45 }, { yPercent: d, scale: 1 + d / 45, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
        });
        all("[data-magnetic]").forEach((el) => {
          const x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" }), y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
          const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.16); y((e.clientY - r.top - r.height / 2) * 0.24); };
          const leave = () => { x(0); y(0); };
          el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
          off.push(() => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); });
        });
      });
      undo = () => { off.forEach((f) => f()); mm.revert(); };
    };
    t = setTimeout(() => void start(), 700);
    return () => { rest.disconnect(); dead = true; clearTimeout(t); undo(); };
  }, []);
  return null;
}
