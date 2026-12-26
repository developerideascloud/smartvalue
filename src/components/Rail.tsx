"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./Icon";

/** Horizontal scroll-snap carousel. Native scrolling handles touch, trackpad and keyboard. */
export function Rail({ label, heading, action, children, className = "gap-6" }: { label: string; heading?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => { el.removeEventListener("scroll", update); ro.disconnect(); };
  }, []);
  const move = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 md:mb-10">
        <div>{heading}</div>
        <div className="flex items-center gap-5">
          {action}
          <div className="flex gap-2 text-forest">
            <button type="button" className="icon-btn" disabled={edge.start} onClick={() => move(-1)} aria-label={`Previous: ${label}`}><Icon name="left" /></button>
            <button type="button" className="icon-btn" disabled={edge.end} onClick={() => move(1)} aria-label={`Next: ${label}`}><Icon name="right" /></button>
          </div>
        </div>
      </div>
      <ul ref={ref} className={`rail -mr-[clamp(1.25rem,0.6rem+2.8vw,3.5rem)] md:mr-0 ${className}`} tabIndex={0} aria-label={label}>{children}</ul>
    </div>
  );
}
