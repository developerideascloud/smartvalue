"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { LINKS, SPL17, isActive } from "@/lib/site";
import { Dialog } from "./Dialog";
import { Icon } from "./Icon";

const KEY = `sv-popup-${SPL17.id}`;
export function Popup() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let dismissed = false;
    try { dismissed = !!localStorage.getItem(KEY); } catch { /* storage blocked: show once per page view */ }
    if (dismissed || !isActive(SPL17)) return;
    const t = setTimeout(() => { if (!document.querySelector("dialog[open], [data-saathi]")) setOpen(true); }, 6000);
    return () => clearTimeout(t);
  }, []);
  if (!open) return null;
  const close = () => {
    try { localStorage.setItem(KEY, "1"); } catch { /* ignore */ }
    setOpen(false);
  };
  return (
    <Dialog label="SPL 17 offer" onClose={close} exit={220} className="offer w-[min(92vw,820px,120vh)] overflow-hidden rounded-sm bg-ivory text-ink">
      <div className="flex items-center justify-between gap-4 pr-1 pl-5">
        <p className="font-display text-xl">SPL 17 rewards</p>
        <button type="button" autoFocus data-close aria-label="Close offer" className="group my-2 mr-2 grid h-11 w-11 place-items-center rounded-full border border-line transition-colors duration-200 hover:border-forest hover:bg-forest hover:text-white"><Icon name="close" size={20} className="transition-transform duration-300 group-hover:rotate-90" /></button>
      </div>
      <Image src={SPL17.image} alt={SPL17.alt} width={1092} height={716} sizes="(min-width: 900px) 820px, 92vw" quality={88} className="h-auto w-full" />
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">Runs until 28 February 2027.</p>
        <a href={LINKS.splPdf} target="_blank" rel="noopener" data-close className="btn"><Icon name="file" size={18} />Open the offer PDF</a>
      </div>
    </Dialog>
  );
}
