"use client";
import { Noto_Sans_Devanagari } from "next/font/google";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import type { Quick } from "@/lib/assistant/engine";
import { languageOf } from "@/lib/assistant/text";
import type { Context, Lang, Reply } from "@/lib/assistant/types";
import { Icon } from "../Icon";
import { Answer, asText } from "./Answer";
import { ACTIONS, COPY } from "./copy";
import { SaathiMark } from "./SaathiMark";
import "./saathi.css";

const deva = Noto_Sans_Devanagari({ subsets: ["devanagari"], variable: "--font-deva", display: "swap", preload: false });
type Item = { id: number; from: "user"; text: string } | { id: number; from: "saathi"; lang: Lang; reply?: Reply; partial?: string; error?: "fail" | "busy"; stopped?: boolean };
type Ask = { message: string; action?: Quick };
type Saved = { items: Item[]; lang: Lang; chosen: boolean };
const KEY = "sv-saathi";

type Recogniser = { lang: string; interimResults: boolean; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onerror: (e: { error: string }) => void; onend: () => void; start(): void; stop(): void; abort(): void };
const recogniser = () => { const w = window as unknown as Record<string, (new () => Recogniser) | undefined>; return w.SpeechRecognition ?? w.webkitSpeechRecognition; };
const restore = (): Saved | null => { try { const s = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Saved | null; return s && Array.isArray(s.items) ? s : null; } catch { return null; } };

export function Chat({ open, onSmall, onClose }: { open: boolean; onSmall: () => void; onClose: () => void }) {
  const [start] = useState(restore);
  const [items, setItems] = useState<Item[]>(start?.items ?? []);
  const [lang, setLang] = useState<Lang>(start?.lang ?? "en");
  const [chosen, setChosen] = useState(start?.chosen ?? false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [online, setOnline] = useState<boolean | null>(null);
  const [away, setAway] = useState(false);
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState<number | null>(null);
  const [voice] = useState(() => !!recogniser());
  const panel = useRef<HTMLDivElement>(null), log = useRef<HTMLDivElement>(null), field = useRef<HTMLTextAreaElement>(null);
  const job = useRef<AbortController | null>(null), mic = useRef<Recogniser | null>(null), last = useRef<Ask | null>(null);
  const next = useRef(Math.max(0, ...(start?.items ?? []).map((i) => i.id)) + 1);
  const copy = COPY[lang];

  useEffect(() => { try { sessionStorage.setItem(KEY, JSON.stringify({ items: items.filter((i) => i.from === "user" || i.reply).slice(-30), lang, chosen })); } catch { /* storage blocked: the chat still works */ } }, [items, lang, chosen]);
  useEffect(() => {
    const c = new AbortController();
    fetch("/api/assistant", { signal: c.signal }).then((r) => r.json()).then((s: { online?: boolean }) => setOnline(!!s.online)).catch(() => { if (!c.signal.aborted) setOnline(false); });
    return () => { c.abort(); job.current?.abort(); mic.current?.abort(); };
  }, []);
  // Phones: the chat fills the part of the screen the keyboard leaves free, and the page behind it is out of reach.
  useEffect(() => {
    const el = panel.current, vv = window.visualViewport, small = matchMedia("(max-width: 639px)");
    if (!open || !el) return;
    const behind = [...document.body.children].filter((c): c is HTMLElement => c instanceof HTMLElement && c !== el && !/SCRIPT|STYLE/.test(c.tagName));
    const fit = () => {
      el.style.setProperty("--h", `${vv?.height ?? innerHeight}px`); el.style.setProperty("--y", `${vv?.offsetTop ?? 0}px`);
      for (const b of behind) b.inert = small.matches;
      document.documentElement.style.overflow = small.matches ? "hidden" : "";
    };
    fit();
    if (small.matches) el.focus({ preventScroll: true }); else field.current?.focus({ preventScroll: true });
    vv?.addEventListener("resize", fit); vv?.addEventListener("scroll", fit); small.addEventListener("change", fit);
    return () => { vv?.removeEventListener("resize", fit); vv?.removeEventListener("scroll", fit); small.removeEventListener("change", fit); for (const b of behind) b.inert = false; document.documentElement.style.overflow = ""; };
  }, [open]);

  const bottom = useCallback((smooth = true) => { const el = log.current; el?.scrollTo({ top: el.scrollHeight, behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" }); }, []);
  // A new answer is brought to its first line, not its last.
  useEffect(() => {
    const el = log.current;
    if (!el || !open || !items.length) return;
    const all = el.querySelectorAll<HTMLElement>("[data-from]"), it = all[all.length - 1];
    const asked = all[all.length - 2];
    const top = asked && it.offsetHeight + asked.offsetHeight > el.clientHeight - 24 ? it.offsetTop - 12 : el.scrollHeight;
    el.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [items, open]);

  const patch = (id: number, p: Partial<Extract<Item, { from: "saathi" }>>) => setItems((l) => l.map((i) => (i.id === id && i.from === "saathi" ? { ...i, ...p } : i)));
  const ask = async (q: Ask, label = q.message, again = false) => {
    if (busy) return;
    // Until someone picks a language, the chat answers in the one they write in.
    const reply: Lang = !chosen && !q.action && label ? (languageOf(label) === "hi" ? "hi" : lang) : lang;
    if (reply !== lang) setLang(reply);
    last.current = q;
    const context: Context = [...items].reverse().find((i): i is Extract<Item, { from: "saathi" }> => i.from === "saathi" && !!i.reply)?.reply?.context ?? {};
    const history = items.slice(-6).flatMap((i) => (i.from === "user" ? [{ role: "user", text: i.text }] : i.reply ? [{ role: "assistant", text: i.reply.text }] : []));
    const id = next.current++;
    setItems((l) => [...(again ? l.filter((i) => i.from === "user" || i.reply) : [...l.filter((i) => i.from === "user" || i.reply), { id: next.current++, from: "user" as const, text: label }]), { id, from: "saathi", lang: reply }]);
    setText(""); setNotice(""); setBusy(true);
    const c = new AbortController();
    job.current = c;
    const limit = setTimeout(() => c.abort("slow"), 30_000);
    let partial = "";
    try {
      const res = await fetch("/api/assistant", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: q.message, action: q.action, lang: reply, context, history }), signal: c.signal });
      if (!res.ok || !res.body) throw new Error(res.status === 429 ? "busy" : "fail");
      setOnline(true);
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "", done = false;
      while (!done) {
        const r = await reader.read();
        buffer += r.value ?? "";
        const lines = buffer.split("\n");
        buffer = lines.pop()!;
        for (const l of lines) {
          if (!l) continue;
          const e = JSON.parse(l) as { type: "delta"; text: string } | { type: "reply"; reply: Reply };
          if (e.type === "delta") { partial += e.text; patch(id, { partial }); } else { patch(id, { reply: e.reply, partial: undefined }); done = true; }
        }
        if (r.done && !done) throw new Error("fail");
      }
    } catch (e) {
      if (c.signal.aborted && c.signal.reason !== "slow") patch(id, { stopped: true, partial: undefined, ...(partial ? { reply: { kind: "ai" as const, text: partial, context } } : {}) });
      else { patch(id, { error: e instanceof Error && e.message === "busy" ? "busy" : "fail", partial: undefined }); if (!navigator.onLine) setOnline(false); }
    } finally { clearTimeout(limit); if (job.current === c) { job.current = null; setBusy(false); } }
  };
  const submit = (e?: FormEvent) => { e?.preventDefault(); const m = text.trim(); if (m.length > 500) setNotice(copy.long); else if (m) void ask({ message: m }); };
  const restart = () => { job.current?.abort(); job.current = null; setBusy(false); setItems([]); setNotice(""); setAway(false); field.current?.focus({ preventScroll: true }); };
  const speak = () => {
    if (listening) return void mic.current?.stop();
    const R = recogniser();
    if (!R) return;
    const r = new R();
    mic.current = r;
    r.lang = lang === "hi" ? "hi-IN" : "en-IN"; r.interimResults = true;
    r.onresult = (e) => setText(Array.from(e.results, (x) => x[0].transcript).join(" ").slice(0, 500));
    r.onerror = (e) => { if (e.error !== "no-speech" && e.error !== "aborted") setNotice(copy.micFail); };
    r.onend = () => { setListening(false); field.current?.focus({ preventScroll: true }); };
    setNotice("");
    try { r.start(); setListening(true); } catch { setNotice(copy.micFail); }
  };
  const copyOut = async (id: number, r: Reply) => { try { await navigator.clipboard.writeText(asText(r)); setCopied(id); setTimeout(() => setCopied((c) => (c === id ? null : c)), 1800); } catch { /* no clipboard permission: nothing to report */ } };
  const tail = items.at(-1);
  const chips = !busy && tail?.from === "saathi" ? tail.reply?.suggestions ?? [] : [];

  return createPortal(
    <div ref={panel} data-saathi={open || undefined} hidden={!open} role="dialog" aria-label={copy.name} tabIndex={-1} lang={lang} className={`saathi ${deva.variable}`}
      onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); if (busy) job.current?.abort(); else onSmall(); } }}>
      <div className="saathi-head on-dark">
        <SaathiMark size={38} />
        <div className="mr-auto min-w-0"><h2>{copy.name}</h2><p data-on={online ?? undefined}><span aria-hidden="true" />{online === null ? copy.connecting : online ? copy.online : copy.offline}</p></div>
        <button type="button" onClick={restart} aria-label={copy.restart} title={copy.restart} disabled={!items.length}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.700-6L4 8.500M4 4v4.500h4.500" /></svg></button>
        <button type="button" onClick={onSmall} aria-label={copy.small} title={copy.small}><Icon name="down" size={22} /></button>
        <button type="button" onClick={onClose} aria-label={copy.close} title={copy.close}><Icon name="close" size={20} /></button>
      </div>
      <div className="saathi-lang" role="group" aria-label={copy.language}>
        {(["en", "hi"] as const).map((l) => <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => { setLang(l); setChosen(true); }}>{l === "en" ? "English" : "हिंदी"}</button>)}
      </div>

      <div ref={log} className="saathi-log" onScroll={(e) => { const el = e.currentTarget; setAway(el.scrollHeight - el.scrollTop - el.clientHeight > 120); }} role="log" aria-label={copy.log} aria-live="polite" aria-busy={busy} tabIndex={0}>
        <div className="saathi-msg" data-from="hello"><div className="saathi-bubble"><p className="whitespace-pre-line">{copy.welcome}</p></div></div>
        {!items.length && <div className="saathi-topics" role="group" aria-label={copy.quick}>{ACTIONS.map((a) => <button key={a.id} type="button" onClick={() => void ask({ message: "", action: a.id }, a[lang])}>{a[lang]}</button>)}</div>}
        {items.map((i) => i.from === "user" ? <div key={i.id} className="saathi-msg" data-from="user"><p className="saathi-bubble"><span className="sr-only">{copy.you}: </span>{i.text}</p></div> : (
          <div key={i.id} className="saathi-msg" data-from="saathi" lang={i.lang}>
            {i.reply ? <><div className="saathi-bubble"><Answer r={i.reply} lang={i.lang} copy={COPY[i.lang]} /></div><button type="button" className="saathi-copy" onClick={() => void copyOut(i.id, i.reply!)}><span aria-live="polite">{copied === i.id ? copy.copied : copy.copy}</span></button></>
              : i.partial ? <div className="saathi-bubble"><p className="whitespace-pre-line">{i.partial}</p></div>
                : i.error || i.stopped ? <div className="saathi-bubble"><p>{i.error ? copy[i.error] : copy.stopped}</p><button type="button" className="saathi-link" onClick={() => last.current && void ask(last.current, undefined, true)}>{copy.retry}</button></div>
                  : <div className="saathi-bubble saathi-typing"><span className="sr-only">{copy.thinking}</span><i /><i /><i /></div>}
          </div>
        ))}
        {chips.length > 0 && <div className="saathi-chips" role="group" aria-label={copy.more}>{chips.map((c) => { const a = ACTIONS.find((x) => x.en === c || x.hi === c); return <button key={c} type="button" onClick={() => void ask(a ? { message: "", action: a.id } : { message: c }, c)}>{c}</button>; })}</div>}
      </div>
      {away && <button type="button" className="saathi-latest" onClick={() => bottom()} aria-label={copy.latest} title={copy.latest}><Icon name="down" size={20} /></button>}

      <form className="saathi-form" onSubmit={submit}>
        {notice && <p role="alert">{notice}</p>}
        <div>
          <textarea ref={field} rows={1} value={text} maxLength={500} placeholder={listening ? copy.listening : copy.input} aria-label={copy.input} enterKeyHint="send" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }} />
          {voice && <button type="button" onClick={speak} aria-pressed={listening} aria-label={listening ? copy.listening : copy.mic} title={copy.mic}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21" /></svg></button>}
          {busy ? <button type="button" data-main onClick={() => job.current?.abort()} aria-label={copy.stop} title={copy.stop}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2" width="12" height="12" rx="1.500" fill="currentColor" /></svg></button>
            : <button type="submit" data-main disabled={!text.trim()} aria-label={copy.send} title={copy.send}><Icon name="up" size={20} /></button>}
        </div>
        <small>{copy.note}</small>
      </form>
    </div>, document.body);
}
