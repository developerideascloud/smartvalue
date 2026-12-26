"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import { CATALOGUE } from "@/lib/discover";
import { Icon } from "../Icon";
import { Mask } from "./ui";

const Viewer = dynamic(() => import("./CatalogueViewer").then((m) => m.CatalogueViewer), { ssr: false });
const leaf = (n: number, cls: string) => <Image src={`/catalogue/${String(n).padStart(2, "0")}.webp`} alt="" width={1360} height={1923} sizes="(min-width: 1024px) 230px, 38vw" quality={80} className={cls} />;

export function Catalogue() {
  const [page, setPage] = useState(0);
  return (
    <div className="catalogue">
      <button type="button" className="catalogue-fan" onClick={() => setPage(1)} aria-label="Preview the product catalogue">{leaf(45, "leaf-c")}{leaf(35, "leaf-b")}{leaf(1, "leaf-a")}</button>
      <div className="py-2 lg:py-10">
        <h2 id="catalogue-title" className="text-[clamp(1.75rem,1.35rem+1.6vw,2.75rem)] leading-tight"><Mask>The product catalogue</Mask></h2>
        <p className="mt-4 max-w-md text-ink/80">Every range in {CATALOGUE.pages} pages, with pack sizes and directions for use. Open it at any section.</p>
        <ul className="mt-5 flex max-w-xl flex-wrap gap-x-5" aria-label="Open the catalogue at a section">
          {CATALOGUE.parts.slice(1).map((s) => <li key={s.title}><button type="button" className="link min-h-11 font-normal" onClick={() => setPage(s.from)} aria-label={`Open catalogue at ${s.title}`}>{s.title}</button></li>)}
        </ul>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" className="btn" onClick={() => setPage(1)}>Preview catalogue</button>
          <a href={CATALOGUE.pdf} target="_blank" rel="noopener" className="btn btn-quiet"><Icon name="file" size={18} />Download PDF, 34 MB</a>
        </div>
      </div>
      {page > 0 && <Viewer start={page} onClose={() => setPage(0)} />}
    </div>
  );
}
