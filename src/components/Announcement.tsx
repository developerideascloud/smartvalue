"use client";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ANNOUNCEMENT } from "@/lib/site";
import { Icon } from "./Icon";

export function Announcement() {
  const home = usePathname() === "/";
  const [paused, setPaused] = useState(false);
  return (
    <section aria-label="Official notice" className={`flex items-stretch border-b border-line bg-sage text-sm font-medium text-ink ${paused ? "paused" : ""}`}>
      <div className={`marquee-hover min-w-0 flex-1 overflow-hidden ${home ? "py-1.5" : "py-2.5"}`}>
        <div className="marquee" style={{ "--dur": "52s" } as React.CSSProperties}>
          <p className="px-8">{ANNOUNCEMENT}</p>
          <p className="px-8" aria-hidden="true">{ANNOUNCEMENT}</p>
        </div>
      </div>
      <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Play notice" : "Pause notice"} className={`grid w-12 flex-none place-items-center border-l border-line motion-reduce:hidden ${home ? "min-h-9 transition-colors duration-200 hover:bg-forest hover:text-ivory" : ""}`}>
        <Icon key={String(paused)} className={home ? "chrome-pop" : undefined} name={paused ? "play" : "pause"} size={16} />
      </button>
    </section>
  );
}
