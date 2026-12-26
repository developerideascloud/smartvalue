"use client";
import Image from "next/image";
import { useState } from "react";
import { Dialog } from "./Dialog";
import { Icon } from "./Icon";

/** Thumbnail first; YouTube only loads after the visitor presses play. */
export function VideoCard({ id, title, local = false, hideTitle = false, size = "md", sizes }: { id: string; title: string; local?: boolean; hideTitle?: boolean; size?: "lg" | "md"; sizes: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`Play video: ${title || "SmartValue video"}`} className="zoom group block w-full self-start text-left">
        <span className="relative block aspect-video overflow-hidden rounded-sm bg-evergreen">
          <Image src={local ? `/images/video/${id}.webp` : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" fill sizes={sizes} quality={70} className="zoom-img object-cover" />
          <span className={`absolute bottom-0 left-0 grid place-items-center rounded-tr-sm bg-ivory text-forest transition-colors duration-300 group-hover:bg-brand group-hover:text-white ${size === "lg" ? "h-16 w-16 md:h-20 md:w-20" : "h-12 w-12"}`}><Icon name="play" size={size === "lg" ? 28 : 20} /></span>
        </span>
        {title && !hideTitle && <span className={`mt-3 block font-semibold leading-snug ${size === "lg" ? "text-lg" : ""}`}>{title}</span>}
      </button>
      {open && (
        <Dialog label={title || "Video"} onClose={() => setOpen(false)} className="on-dark w-[min(94vw,1200px,142vh)] bg-evergreen text-ivory">
          <div className="flex items-center justify-between gap-4 py-2 pr-2 pl-4">
            <p className="line-clamp-1 font-semibold">{title}</p>
            <button type="button" autoFocus onClick={() => setOpen(false)} aria-label="Close video" className="grid h-11 w-11 flex-none place-items-center"><Icon name="close" size={24} /></button>
          </div>
          <iframe src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`} title={title || "SmartValue video"} allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="block aspect-video w-full border-0" />
        </Dialog>
      )}
    </>
  );
}
