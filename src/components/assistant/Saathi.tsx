"use client";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { SaathiMark } from "./SaathiMark";

const load = () => import("./Chat").then((m) => m.Chat);
const Chat = dynamic(load, { ssr: false });
/** Only this button is on the page at first. The chat itself is downloaded when someone reaches for it. */
export function Saathi() {
  const [state, setState] = useState<"off" | "open" | "small">("off");
  const btn = useRef<HTMLButtonElement>(null);
  const leave = (to: "off" | "small") => { setState(to); requestAnimationFrame(() => btn.current?.focus({ preventScroll: true })); };
  return (
    <>
      <button ref={btn} type="button" className="saathi-open" data-hidden={state === "open"} aria-haspopup="dialog" aria-expanded={state === "open"} aria-label={state === "small" ? "Ask Saathi: return to SmartValue Saathi AI" : "Ask Saathi: open SmartValue Saathi AI"}
        onPointerEnter={() => void load()} onFocus={() => void load()} onClick={() => setState("open")}>
        <SaathiMark /><span className="saathi-word">Ask Saathi</span>{state === "small" && <span aria-hidden="true" className="saathi-waiting" />}
      </button>
      {state !== "off" && <Chat open={state === "open"} onSmall={() => leave("small")} onClose={() => leave("off")} />}
    </>
  );
}
