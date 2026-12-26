"use client";
import Image from "next/image";
import { useState, type CSSProperties } from "react";

type Layer = Pic & { n: number };
export type Pic = { id: string; src: string; w: number; h: number; alt?: string; focus?: string; contain?: boolean; /** Colour behind a contained picture. */ ground?: string };
/**
 * Swaps photographs without ever showing an empty frame: the current one stays put
 * until the next has downloaded AND decoded, then the new one fades in on top.
 */
export function Crossfade({ pic, sizes, quality = 88, className = "", imgClass = "", plain, onShown }: { pic: Pic; sizes: string; quality?: number; className?: string; imgClass?: string; plain?: boolean; onShown?: (id: string) => void }) {
  const [s, set] = useState<{ base: Layer | null; top: Layer; on: boolean }>({ base: null, top: { ...pic, n: 0 }, on: true });
  // Every arrival is a fresh layer, so its load event always fires. Coming back to the photograph still on screen just keeps it.
  if (s.top.id !== pic.id) set(!s.on && s.base?.id === pic.id ? { base: null, top: s.base, on: true } : { base: s.on ? s.top : s.base, top: { ...pic, n: s.top.n + 1 }, on: false });
  const show = (id: string) => { set((v) => (v.top.id === id ? { ...v, on: true } : v)); onShown?.(id); };
  const layers = s.base ? [s.base, s.top] : [s.top];
  return (
    <span className={`crossfade ${className}`} data-loading={!s.on}>
      {layers.map((p) => (
        <span key={p.n} className="layer" data-on={p !== s.top || s.on} style={p.ground ? { background: p.ground } : undefined}>
          <Image src={p.src} alt={p === s.top ? p.alt ?? "" : ""} width={p.w} height={p.h} sizes={sizes} quality={quality} unoptimized={plain} loading={s.base ? "eager" : "lazy"} draggable={false}
            className={imgClass} style={{ objectFit: p.contain ? "contain" : "cover", objectPosition: p.focus } as CSSProperties}
            onLoad={(e) => { if (p !== s.top || s.on) return; const done = () => show(p.id); void e.currentTarget.decode().then(done, done); }}
            onError={() => { if (p === s.top && !s.on) show(p.id); }} />
        </span>
      ))}
    </span>
  );
}
