"use client";
import Image from "next/image";
import { useDeferredValue, useState } from "react";
import type { Cell } from "@/lib/content";

const PAGE = 40;
/** Searchable table. The first row is the header; rows load in pages so long lists stay fast. */
export function DataTable({ head, rows, label, numericLast = false }: { head: string[]; rows: Cell[][]; label: string; numericLast?: boolean }) {
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);
  const query = useDeferredValue(q).trim().toLowerCase();
  const hits = query ? rows.filter((r) => query.split(/\s+/).every((w) => r.some((c) => c.x.toLowerCase().includes(w)))) : rows;
  const searchable = rows.length > 12;
  return (
    <div>
      {searchable && (
        <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <label className="w-full max-w-md"><span className="sr-only">Search {label}</span>
            <input type="search" className="field" placeholder={`Search ${label.toLowerCase()}`} value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} />
          </label>
          <p className="text-sm text-muted" role="status">{hits.length === rows.length ? `${rows.length} entries` : `${hits.length} of ${rows.length} entries`}</p>
        </div>
      )}
      <div className="overflow-x-auto rounded-sm border border-line bg-white" tabIndex={0} role="region" aria-label={label}>
        <table className="w-full border-collapse text-left text-[0.9375rem]">
          <thead className="bg-forest text-ivory"><tr>{head.map((h, i) => <th key={i} scope="col" className={`px-3 py-3 font-semibold sm:px-5 ${numericLast && i === head.length - 1 ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
          <tbody>
            {hits.slice(0, shown).map((r, i) => (
              <tr key={i} className="border-t border-line even:bg-ivory">
                {r.map((c, j) => (
                  <td key={j} className={`px-3 py-3 align-middle [overflow-wrap:anywhere] sm:px-5 ${numericLast && j === r.length - 1 ? "text-right font-semibold whitespace-nowrap tabular-nums" : ""}`}>
                    {c.img && <Image src={c.img} alt={c.x || r.find((x) => /[a-z]{3}/i.test(x.x))?.x || ""} width={64} height={72} quality={70} className="h-[72px] w-16 rounded-sm bg-sage object-cover object-top" />}
                    {c.x}
                  </td>
                ))}
              </tr>
            ))}
            {!hits.length && <tr><td colSpan={head.length} className="px-5 py-10 text-center text-muted">Nothing matches “{q}”. Try a shorter word or a code.</td></tr>}
          </tbody>
        </table>
      </div>
      {hits.length > shown && <button type="button" className="btn btn-quiet mt-5" onClick={() => setShown(shown + 100)}>Show more ({hits.length - shown} left)</button>}
    </div>
  );
}
