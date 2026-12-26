"use client";
import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent, type PointerEvent, type RefObject } from "react";

/**
 * Shared behaviour of the two large carousels. A slide is marked with data-slide="n".
 * It never moves on until the next slide's pictures are downloaded and decoded, so the stage is never blank.
 */
export function useDeck(root: RefObject<HTMLElement | null>, count: number, warm: number) {
  const [index, setIndex] = useState(0);
  const [seen, setSeen] = useState(() => new Set([0]));
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [reading, setReading] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [busy, setBusy] = useState(false);
  const [offscreen, setOffscreen] = useState(true);
  const [announce, setAnnounce] = useState(false);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const goal = useRef(0);
  const auto = useRef(false);
  const calm = useRef<ReturnType<typeof setTimeout>>(undefined);

  const go = (to: number, byUser = true) => {
    const next = (to + count) % count;
    goal.current = next;
    auto.current = !byUser;
    if (byUser) { clearTimeout(calm.current); setBusy(false); }
    setSeen((s) => new Set(s).add(next).add((next + 1) % count));
    const show = () => { if (goal.current !== next) return; auto.current = false; setDir(to >= index ? "next" : "prev"); setIndex(next); setAnnounce(byUser); };
    const art = () => [...(root.current?.querySelectorAll<HTMLImageElement>(`[data-slide="${next}"] img`) ?? [])];
    const loaded = (l: HTMLImageElement[]) => l.length > 0 && l.every((i) => i.complete && i.currentSrc);
    if (loaded(art()) && art().every((i) => i.naturalWidth)) return void Promise.all(art().map((i) => i.decode())).then(show, show);
    const started = performance.now();
    const wait = () => {
      if (goal.current !== next || !root.current) return;
      const l = art();
      // A file that failed counts as loaded, so one bad picture never stops the carousel.
      if (loaded(l)) void Promise.allSettled(l.map((i) => i.decode())).then(show);
      else if (performance.now() - started > 30000) show();
      else setTimeout(wait, 60);
    };
    setTimeout(wait, 30);
  };
  /** Steps from where the visitor is heading, but ignores an automatic change that has not landed yet. */
  const step = (d: number) => go((auto.current ? index : goal.current) + d);
  /** Holds the show for a while after a tap inside the slide. */
  const rest = () => { setBusy(true); clearTimeout(calm.current); calm.current = setTimeout(() => setBusy(false), 8000); };

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(([e]) => {
      setOffscreen(!e.isIntersecting);
      // The second slide is fetched only once this carousel is on screen and the page has settled.
      if (e.isIntersecting && !t) t = setTimeout(() => { setSeen((s) => new Set(s).add(1)); if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false); }, warm);
    }, { threshold: 0.2 });
    if (root.current) io.observe(root.current);
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => { clearTimeout(t); clearTimeout(calm.current); io.disconnect(); document.removeEventListener("visibilitychange", onVisibility); };
  }, [root, warm]);

  return {
    index, seen, dir, playing, setPlaying, announce, go, step, rest,
    running: playing && !held && !reading && !busy && !offscreen && !hidden,
    /** For the parts a visitor reads: the show waits while the mouse is on them. */
    hover: {
      onPointerEnter: (e: PointerEvent) => { if (e.pointerType === "mouse") setReading(true); },
      onPointerLeave: (e: PointerEvent) => { if (e.pointerType === "mouse") setReading(false); },
    },
    /** Keyboard users keep the slide they are on. A resting mouse does not stop the show. */
    hold: {
      onFocus: (e: FocusEvent) => { if (e.target.matches(":focus-visible")) setHeld(true); },
      onBlur: (e: FocusEvent) => { if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false); },
      onKeyDown: (e: KeyboardEvent) => { if (e.key === "ArrowRight") { e.preventDefault(); step(1); } else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); } },
    },
    swipe: {
      onPointerDown: (e: PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY }; swiped.current = false; },
      onPointerUp: (e: PointerEvent) => {
        const d = drag.current; drag.current = null;
        if (!d) return;
        const dx = e.clientX - d.x;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - d.y)) { swiped.current = true; step(dx < 0 ? 1 : -1); }
      },
      onPointerCancel: () => { drag.current = null; },
      onClickCapture: (e: MouseEvent) => { if (swiped.current) { e.preventDefault(); e.stopPropagation(); swiped.current = false; } },
      onDragStart: (e: { preventDefault(): void }) => e.preventDefault(),
    },
  };
}
export const two = (n: number) => String(n).padStart(2, "0");
