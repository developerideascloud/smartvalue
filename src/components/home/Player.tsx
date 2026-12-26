"use client";
import Image from "next/image";
import { useRef } from "react";
import type { Mini } from "@/lib/discover";
import { Dialog } from "../Dialog";
import { Icon } from "../Icon";
import { MiniCard } from "./ProductBits";

export type Film = { id: string; title: string; note: string; image: string };
/** The YouTube frame loads only when this opens, and never starts by itself. */
export function Player({ film, products, related, onFilm, onClose }: { film: Film; products: Mini[]; related: Film[]; onFilm: (id: string) => void; onClose: () => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const aside = products.length > 0 || related.length > 0;
  return (
    <Dialog label={film.title} onClose={onClose} className={`on-dark max-h-[96dvh] overflow-y-auto bg-evergreen text-ivory ${aside ? "w-[min(96vw,1360px)]" : "w-[min(96vw,1280px,148vh)]"}`}>
      <div className="flex items-center gap-1 py-1.5 pr-1.5 pl-4">
        <p className="mr-auto line-clamp-1 font-semibold">{film.title}</p>
        <button type="button" onClick={() => void frame.current?.requestFullscreen?.()} aria-label="Full screen" className="grid h-11 w-11 flex-none place-items-center"><Icon name="expand" size={20} /></button>
        <button type="button" autoFocus onClick={onClose} aria-label="Close video" className="grid h-11 w-11 flex-none place-items-center"><Icon name="close" size={24} /></button>
      </div>
      <div className={aside ? "grid lg:grid-cols-[1fr_330px]" : ""}>
        <div ref={frame} className="grid place-items-center self-start bg-black">
          <iframe key={film.id} src={`https://www.youtube-nocookie.com/embed/${film.id}?rel=0`} title={film.title} allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="block aspect-video max-h-screen w-full border-0" />
        </div>
        {aside && (
          <div key={film.id} className="swap-in grid content-start gap-7 p-5 lg:max-h-[calc(96dvh-56px)] lg:overflow-y-auto lg:p-6">
            {products.length > 0 && <div><p className="font-display text-xl">In this film</p><ul className="mt-4 grid gap-4">{products.map((p) => <li key={p.slug}><MiniCard p={p} onDark note="Explore product" sizes="72px" /></li>)}</ul></div>}
            {related.length > 0 && (
              <div style={{ "--i": 1 } as React.CSSProperties}><p className="font-display text-xl">Watch next</p>
                <ul className="mt-4 grid gap-4">{related.map((r) => <li key={r.id}><button type="button" onClick={() => onFilm(r.id)} aria-label={`Watch next: ${r.title}`} className="grid w-full grid-cols-[112px_1fr] items-center gap-3 text-left"><Image src={r.image} alt="" width={1280} height={720} sizes="112px" quality={70} className="aspect-video w-full rounded-sm object-cover" /><span><span className="line-clamp-2 leading-snug font-semibold">{r.title}</span><span className="block text-sm text-ivory/75">{r.note}</span></span></button></li>)}</ul>
              </div>
            )}
          </div>
        )}
      </div>
    </Dialog>
  );
}
