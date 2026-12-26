"use client";
import { useRef, useState } from "react";
import type { Office } from "@/lib/branches";
import { Icon } from "./Icon";
import "./presence.css";

const maps = (o: Office) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`SmartValue Limited, ${o.address}`)}`;
/** Searchable branch directory. No map until exact coordinates and an authorised boundary file are supplied. */
export function Presence({ offices }: { offices: Office[] }) {
  const [q, setQ] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("Delhi");
  const card = useRef<HTMLDivElement>(null);
  const states = [...new Set(offices.map((o) => o.state))].sort();
  const term = q.trim().toLowerCase(), pin = term.replace(/\s/g, "");
  const hits = offices.filter((o) => (!state || o.state === state) && (!term || o.city.toLowerCase().includes(term) || o.state.toLowerCase().includes(term) || o.address.toLowerCase().includes(term) || (/^\d{2,6}$/.test(pin) && !!o.pin?.startsWith(pin))))
    .sort((a, b) => a.state.localeCompare(b.state) || a.city.localeCompare(b.city));
  const o = hits.find((x) => x.city === city) ?? hits[0];
  const clear = () => { setQ(""); setState(""); };
  return (
    <section id="branches" aria-labelledby="presence-title" className="presence section bg-sage">
      <div className="wrap">
        <div className="grid items-end gap-x-14 gap-y-6 lg:grid-cols-[6fr_6fr]">
          <div>
            <h2 id="presence-title" className="text-h2">Explore our presence</h2>
            <p className="mt-4 max-w-md text-ink/80">{offices.length} branch offices in {states.length} states and union territories. Find the one nearest to you.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-[1fr_15rem]" role="search" aria-label="Branch offices">
            <label className="block"><span className="mb-1.5 block text-sm font-semibold">City or PIN code</span><input className="field" type="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kolkata or 700" /></label>
            <label className="block"><span className="mb-1.5 block text-sm font-semibold">State</span><select className="field" value={state} onChange={(e) => setState(e.target.value)}><option value="">All states</option>{states.map((s) => <option key={s}>{s}</option>)}</select></label>
          </div>
        </div>
        <div className="mt-8 grid gap-x-14 gap-y-6 lg:mt-10 lg:grid-cols-[6fr_6fr]">
          <div>
            <p className="border-b border-forest/25 pb-3 text-sm font-semibold text-forest" role="status">{hits.length} {hits.length === 1 ? "branch" : "branches"}</p>
            {hits.length ? (
              <ul className="offices" aria-label="Branches" tabIndex={-1}>
                {hits.map((x) => (
                  <li key={x.city}><button type="button" className="office" aria-pressed={x === o} onClick={() => { setCity(x.city); if (innerWidth < 1024) card.current?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }}><span className="font-display text-xl leading-tight">{x.city}</span><span className="text-sm text-muted">{x.state}</span></button></li>
                ))}
              </ul>
            ) : <div className="py-8"><p className="max-w-sm text-ink/80">No branch matches that search. Try the first digits of your PIN code or a nearby city.</p><button type="button" className="btn mt-5" onClick={clear}>Show all branches</button></div>}
          </div>
          <div ref={card} className="self-start rounded-sm bg-ivory p-6 md:p-9 lg:sticky lg:top-28 lg:min-h-[29rem]" aria-live="polite">
            {o ? (
              <div key={o.city} className="swap-in">
                <h3 className="text-[clamp(1.875rem,1.5rem+1.6vw,2.875rem)] leading-none">{o.city}</h3>
                {o.state !== o.city && <p className="mt-2 text-muted">{o.state}</p>}
                <address className="mt-5 border-t-2 border-gold pt-5 not-italic" style={{ "--i": 1 } as React.CSSProperties}>
                  <p className="max-w-lg text-lead [overflow-wrap:anywhere]">{o.address}</p>
                  <ul className="mt-5 grid gap-1">
                    {o.phones.map((p) => <li key={p.href}><a href={p.href} className="inline-flex min-h-11 items-center gap-3 font-semibold text-forest"><Icon name="phone" />{p.label}</a></li>)}
                    {o.email && <li><a href={`mailto:${o.email}`} className="inline-flex min-h-11 items-center gap-3 font-semibold text-forest [overflow-wrap:anywhere]"><Icon name="mail" />{o.email}</a></li>}
                  </ul>
                  {o.person && <p className="mt-3 text-muted">Ask for {o.person}</p>}
                </address>
                <div className="mt-6" style={{ "--i": 2 } as React.CSSProperties}><a href={maps(o)} target="_blank" rel="noopener" className="btn" aria-label={`Get directions to the ${o.city} branch, opens Google Maps`}>Get directions<Icon name="external" size={18} /></a></div>
              </div>
            ) : <p className="text-muted">Choose a branch to see its address and contacts.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
