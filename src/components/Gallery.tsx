"use client";
import Image from "next/image";
import { useState } from "react";
import type { GalleryItem } from "@/lib/content";
import { Dialog } from "./Dialog";
import { Icon } from "./Icon";

const PAGE = 8;
export function Gallery({ items, label }: { items: GalleryItem[]; label: string }) {
  const [shown, setShown] = useState(PAGE);
  const [at, setAt] = useState<number | null>(null);
  const move = (d: number) => setAt((i) => i === null ? i : (i + d + items.length) % items.length);
  const name = (i: number) => `${label}, photo ${i + 1} of ${items.length}`;
  return (
    <div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 lg:gap-3">
        {items.slice(0, shown).map((g, i) => (
          <li key={g.src}>
            <button type="button" onClick={() => setAt(i)} aria-label={`Open ${name(i)}`} className="zoom block aspect-[4/3] w-full overflow-hidden rounded-sm bg-sage">
              <Image src={g.src} alt="" width={480} height={360} sizes="(min-width: 1024px) 24vw, (min-width: 640px) 32vw, 48vw" quality={70} className="zoom-img h-full w-full object-cover" />
            </button>
          </li>
        ))}
      </ul>
      {items.length > shown && <button type="button" className="btn btn-quiet mt-5" onClick={() => setShown(items.length)}>Show all {items.length} photos</button>}
      {at !== null && (
        <Dialog label={label} onClose={() => setAt(null)} className="on-dark h-dvh w-screen bg-evergreen text-ivory">
          <div className="grid h-full grid-rows-[auto_1fr]" onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}>
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <p className="line-clamp-1 font-semibold" aria-live="polite">{name(at)}</p>
              <div className="flex gap-2">
                <button type="button" className="icon-btn" onClick={() => move(-1)} aria-label="Previous photo"><Icon name="left" /></button>
                <button type="button" autoFocus className="icon-btn" onClick={() => move(1)} aria-label="Next photo"><Icon name="right" /></button>
                <button type="button" className="icon-btn" onClick={() => setAt(null)} aria-label="Close photo"><Icon name="close" /></button>
              </div>
            </div>
            <div className="relative min-h-0"><Image key={items[at].src} src={items[at].src} alt={items[at].alt || name(at)} fill sizes="100vw" quality={80} className="object-contain p-2 md:p-6" /></div>
          </div>
        </Dialog>
      )}
    </div>
  );
}
