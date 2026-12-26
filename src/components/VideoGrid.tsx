"use client";
import { useDeferredValue, useState } from "react";
import { VideoCard } from "./Video";

const PAGE = 12;
/** Long video lists: searchable by name, revealed a page at a time. */
export function VideoGrid({ videos, label }: { videos: { id: string; title: string }[]; label: string }) {
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);
  const query = useDeferredValue(q).trim().toLowerCase();
  const hits = query ? videos.filter((v) => v.title.toLowerCase().includes(query)) : videos;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <label className="w-full max-w-md"><span className="sr-only">Search {label}</span><input type="search" className="field" placeholder="Search by name or vehicle" value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} /></label>
        <p className="text-sm text-muted" role="status">{hits.length} videos</p>
      </div>
      {hits.length ? (
        <ul className="mt-8 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {hits.slice(0, shown).map((v) => <li key={v.id}><VideoCard id={v.id} title={v.title} sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw" /></li>)}
        </ul>
      ) : <p className="mt-8 text-muted">Nothing matches “{q}”. Try part of a name.</p>}
      {hits.length > shown && <button type="button" className="btn btn-quiet mt-8" onClick={() => setShown(shown + 24)}>Show more ({hits.length - shown} left)</button>}
    </div>
  );
}
