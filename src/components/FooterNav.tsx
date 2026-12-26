"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import { Icon } from "./Icon";

/** A link column. On the homepage it folds into an accordion on phones; everywhere else it is always open. */
export function FooterNav({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const items = links.map((l) => <li key={l.label} className="home:max-md:last:pb-4"><Link href={l.href} className="foot-link inline-block py-1.5 text-ivory/85">{l.label}</Link></li>);
  if (usePathname() !== "/") return <nav aria-label={title} className="max-lg:first-of-type:row-span-2"><h2 className="text-xl">{title}</h2><ul className="mt-3">{items}</ul></nav>;
  return (
    <nav aria-label={title} className="border-b border-ivory/20 md:border-0">
      <h2 className="text-xl">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex min-h-14 w-full items-center justify-between text-left md:hidden">{title}<Icon name="down" className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} /></button>
        <span className="hidden md:block">{title}</span>
      </h2>
      <div id={id} className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out-soft md:visible md:mt-3 md:grid-rows-[1fr] ${open ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}>
        <ul className="overflow-hidden">
          {items}
        </ul>
      </div>
    </nav>
  );
}
