"use client";
import Link from "next/link";
import { cloneElement, isValidElement, useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { INCOME_NOTE, JOURNEY } from "@/lib/site";
import { ART } from "../JourneyArt";
import { Mask } from "./ui";

type Kids = { children?: ReactNode };
/** pathLength=1 on every shape, so one CSS rule can draw them all. */
const drawable = (n: ReactNode): ReactNode =>
  Array.isArray(n) ? n.map((c, i) => <Keyed key={i}>{drawable(c)}</Keyed>)
    : isValidElement(n) ? cloneElement(n as ReactElement<Kids & { pathLength?: number }>, typeof n.type === "string" && n.type !== "g" ? { pathLength: 1 } : {}, drawable((n.props as Kids).children)) : n;
const Keyed = ({ children }: Kids) => <>{children}</>;

const WAVE = "M0 96 C60 96 90 70 150 70 S360 26 450 26 S660 70 750 70 S960 26 1050 26 S1150 8 1200 8";
const TOP = [70, 26, 70, 26];

export function HomeJourney() {
  const [active, setActive] = useState(0);
  const chosen = useRef(false);
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  // The gold line opens each stage as it reaches the node, until the visitor picks one.
  useEffect(() => {
    const el = root.current;
    const on = (e: Event) => { if (!chosen.current) setActive(Math.min(3, Math.max(0, Math.floor((e as CustomEvent<number>).detail * 4 - 0.35)))); };
    el?.addEventListener("journey", on);
    return () => el?.removeEventListener("journey", on);
  }, []);
  const pick = (i: number) => { chosen.current = true; setActive(i); };
  const onKey = (e: React.KeyboardEvent) => {
    const to = { ArrowRight: active + 1, ArrowDown: active + 1, ArrowLeft: active - 1, ArrowUp: active - 1, Home: 0, End: 3 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const n = (to + 4) % 4;
    pick(n); tabs.current[n]?.focus();
  };
  const s = JOURNEY[active];
  return (
    <section ref={root} id="smart-opportunity" aria-labelledby="journey-title" className="on-dark section overflow-hidden bg-forest text-ivory">
      <div className="wrap">
        <div className="grid items-end gap-x-16 gap-y-5 lg:grid-cols-[7fr_5fr]">
          <h2 id="journey-title" className="text-[clamp(2.25rem,1.5rem+3.1vw,4.25rem)] leading-[1.05]"><Mask>Smart Opportunity</Mask></h2>
          <p className="max-w-lg text-lead text-ivory/85">SmartValue provides a platform to join as an associate. See how the plan works before you register.</p>
        </div>

        {/* Desktop: one path, four stages */}
        <div className="hidden lg:block">
          <div className="relative mt-10 pb-1">
            <div className="absolute inset-x-0 top-0 h-[104px]" aria-hidden="true">
              <svg viewBox="0 0 1200 104" preserveAspectRatio="none" className="absolute inset-0 h-full w-full fill-none"><path d={WAVE} vectorEffect="non-scaling-stroke" strokeWidth="1.5" className="stroke-ivory/25" /></svg>
              <div data-path="across" className="absolute inset-0"><svg viewBox="0 0 1200 104" preserveAspectRatio="none" className="h-full w-full fill-none"><path d={WAVE} vectorEffect="non-scaling-stroke" strokeWidth="2.5" className="stroke-gold" /></svg></div>
            </div>
            <div role="tablist" aria-label="Smart Opportunity stages" onKeyDown={onKey} className="relative grid grid-cols-4">
              {JOURNEY.map((j, i) => (
                <button key={j.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`stage-${j.id}`} aria-selected={i === active} aria-controls="stage-panel" tabIndex={i === active ? 0 : -1} onClick={() => pick(i)} className="group flex flex-col items-center px-3 pb-3 text-center">
                  <span className="block h-[116px]"><span className="node relative grid h-14 w-14 place-items-center rounded-full border border-gold bg-forest font-display text-xl text-gold" style={{ top: TOP[i] - 28 }}>{`0${i + 1}`}</span></span>
                  <span className={`font-display text-[clamp(1.125rem,1.5vw,1.5rem)] leading-tight transition-colors duration-300 ${i === active ? "text-white" : "text-ivory/75 group-hover:text-ivory"}`}>{j.title}</span>
                </button>
              ))}
            </div>
          </div>
          <div role="tabpanel" id="stage-panel" aria-labelledby={`stage-${s.id}`} className="mt-9 border-t border-ivory/20 pt-10">
            <div key={s.id} className="grid min-h-[270px] grid-cols-[5fr_7fr] items-center gap-16">
              <svg viewBox="40 30 330 240" className="journey-figure mx-auto h-[270px] w-full fill-none stroke-ivory/85 [&_.gold]:stroke-gold" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{drawable((ART[s.id] as ReactElement<Kids>).props.children)}</svg>
              <div className="swap-in">
                <h3 className="text-[clamp(1.75rem,2.6vw,2.625rem)] leading-tight">{s.title}</h3>
                <p className="mt-4 max-w-xl text-[clamp(1.0625rem,1.35vw,1.3125rem)] leading-relaxed text-ivory/90" style={{ "--i": 1 } as React.CSSProperties}>{s.text}</p>
                <p className="mt-6" style={{ "--i": 2 } as React.CSSProperties}><Link href={s.href} className="link inline-flex min-h-11 items-center">{s.cta}</Link></p>
              </div>
            </div>
          </div>
        </div>

        {/* Phones and tablets: a vertical path with every stage open */}
        <div className="relative mt-10 lg:hidden">
          <span aria-hidden="true" className="absolute top-6 bottom-24 left-[23px] w-px bg-ivory/25"><span data-path="down" className="absolute inset-y-0 -left-px block w-[3px] bg-gold" /></span>
          <ol className="grid gap-10" data-grid>
            {JOURNEY.map((j, i) => (
              <li key={j.id} className="relative pl-[72px]">
                <span aria-hidden="true" className="absolute top-0 left-0 grid h-12 w-12 place-items-center rounded-full border border-gold bg-forest font-display text-lg text-gold">{`0${i + 1}`}</span>
                <h3 className="pt-2 text-[1.5rem] leading-tight md:text-[1.875rem]">{j.title}</h3>
                <p className="mt-3 max-w-xl text-ivory/90">{j.text}</p>
                <Link href={j.href} className="link mt-1 inline-flex min-h-11 items-center">{j.cta}</Link>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-10 flex flex-col gap-6 border-t border-ivory/20 pt-7 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
          <p className="max-w-3xl text-sm text-ivory/85">{INCOME_NOTE}</p>
          <Link href="/smart-opportunity" data-magnetic className="btn btn-ivory flex-none">More details</Link>
        </div>
      </div>
    </section>
  );
}
