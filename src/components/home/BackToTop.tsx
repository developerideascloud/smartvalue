"use client";
import { useEffect, useRef } from "react";
import { Icon } from "../Icon";

/** Appears when the visitor scrolls back up (or reaches the end), so it never sits on content being read. The ring shows how far down the page you are. */
export function BackToTop() {
  const btn = useRef<HTMLButtonElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  useEffect(() => {
    let queued = 0, last = scrollY, show = false, max = 0;
    // Page height is read when it changes, never while scrolling.
    const size = new ResizeObserver(() => { max = document.documentElement.scrollHeight - innerHeight; });
    size.observe(document.body);
    const paint = () => {
      queued = 0;
      if (scrollY < innerHeight) show = false;
      else if (scrollY > max - 80 || scrollY < last - 6) show = true;
      else if (scrollY > last + 6) show = false;
      last = scrollY;
      if (btn.current && btn.current.dataset.on !== String(show)) btn.current.dataset.on = String(show);
      ring.current?.setAttribute("stroke-dashoffset", String(1 - (max > 0 ? Math.min(1, scrollY / max) : 0)));
    };
    const on = () => { queued ||= requestAnimationFrame(paint); };
    addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); size.disconnect(); cancelAnimationFrame(queued); };
  }, []);
  return (
    <button ref={btn} type="button" data-on="false" aria-label="Back to top" onClick={() => { scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); document.getElementById("main")?.focus({ preventScroll: true }); }}
      className="to-top fixed right-[22px] z-30 grid h-12 w-12 place-items-center rounded-full bg-ivory text-forest shadow-[0_6px_20px_-8px_rgb(9_44_32/0.6)] lg:h-11 lg:w-11">
      <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90 fill-none" strokeWidth="2" aria-hidden="true"><circle cx="24" cy="24" r="22" className="stroke-line" /><circle ref={ring} cx="24" cy="24" r="22" pathLength="1" strokeDasharray="1" strokeDashoffset="1" className="stroke-brand" /></svg>
      <Icon name="up" size={18} />
    </button>
  );
}
