"use client";
import Link from "next/link";
import { useState } from "react";
import { INCOME_NOTE, JOURNEY } from "@/lib/site";
import { ART } from "./JourneyArt";

export function Journey() {
  const [active, setActive] = useState(0);
  const step = JOURNEY[active];
  return (
    <section id="smart-opportunity" aria-labelledby="journey-title" className="on-dark section bg-forest text-ivory">
      <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[5fr_7fr]">
        <div className="flex flex-col">
          <h2 id="journey-title" className="text-h2">Smart Opportunity</h2>
          <p className="mt-5 max-w-md text-lead text-ivory/85">SmartValue provides a platform to join as an associate. See how the plan works before you register.</p>
          <svg key={step.id} viewBox="40 30 330 240" className="journey-art panel-in mt-8 hidden w-full max-w-[420px] fill-none stroke-ivory/80 [&_.gold]:stroke-gold lg:block" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{ART[step.id]}</svg>
          <Link href="/smart-opportunity" className="btn btn-ivory mt-auto hidden self-start lg:inline-flex">More details</Link>
        </div>
        <ol className="relative" data-journey>
          <span aria-hidden="true" className="absolute top-8 bottom-8 left-[9px] w-px bg-ivory/20"><span className="journey-line block h-full w-full origin-top bg-gold" /></span>
          {JOURNEY.map((s, i) => {
            const on = i === active;
            return (
              <li key={s.id} className="relative pl-12 md:pl-16">
                <span aria-hidden="true" className={`absolute top-[1.65rem] left-0 h-[19px] w-[19px] rounded-full border transition-colors duration-300 ${on ? "border-gold bg-gold" : "border-gold bg-forest"}`} />
                <h3>
                  <button type="button" aria-expanded={on} aria-controls={`journey-${s.id}`} onClick={() => setActive(i)}
                    className={`w-full py-5 text-left font-display text-[clamp(1.375rem,1.1rem+1.2vw,2.125rem)] leading-tight transition-colors ${on ? "text-white" : "text-ivory/75 hover:text-ivory"}`}>{s.title}</button>
                </h3>
                <div id={`journey-${s.id}`} inert={!on} className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out-soft ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="overflow-hidden">
                    <p className="max-w-xl text-lead text-ivory/90">{s.text}</p>
                    <Link href={s.href} className="link mt-3 mb-6 inline-flex min-h-11 items-center">{s.cta}</Link>
                  </div>
                </div>
                {i < JOURNEY.length - 1 && <hr className="border-ivory/15" />}
              </li>
            );
          })}
        </ol>
        <div className="border-t border-ivory/20 pt-6 lg:col-span-2">
          <p className="max-w-4xl text-sm text-ivory/85">{INCOME_NOTE}</p>
          <Link href="/smart-opportunity" className="btn btn-ivory mt-6 w-full sm:w-auto lg:hidden">More details</Link>
        </div>
      </div>
    </section>
  );
}
