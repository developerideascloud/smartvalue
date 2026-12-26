import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Card, Lang, Reply } from "@/lib/assistant/types";
import { rupees } from "@/lib/format";
import { Icon } from "../Icon";
import type { Copy } from "./copy";

const Go = ({ href, className, children, label }: { href: string; className?: string; children: ReactNode; label?: string }) =>
  href.startsWith("/") ? <Link href={href} prefetch={false} className={className} aria-label={label}>{children}</Link>
    : /^(tel|mailto):/.test(href) ? <a href={href} className={className} aria-label={label}>{children}</a>
      : <a href={href} target="_blank" rel="noopener" className={className} aria-label={label}>{children}<Icon name="external" size={14} /></a>;
/** Phone numbers and email addresses in an answer can be tapped. */
const tappable = (text: string) => text.split(/(1800-296-1133|0124-\d{7}|[\w.]+@svpsl\.in)/).map((x, i) => (i % 2 ? <a key={i} href={x.includes("@") ? `mailto:${x}` : `tel:${x.replace(/\D/g, "")}`}>{x}</a> : x));
const when = (iso: string, lang: Lang) => new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata", numberingSystem: "latn", ...(iso.length > 10 ? { hour: "numeric", minute: "2-digit" } : {}) }).format(new Date(iso));

const Photo = ({ c, size, none }: { c: Card; size: number; none: string }) => <span className="saathi-photo" style={{ width: size, height: size }}>{c.image ? <Image src={c.image} alt="" width={1080} height={1080} sizes={`${size}px`} quality={80} /> : <span>{none}</span>}</span>;
const Price = ({ c, copy }: { c: Card; copy: Copy }) => <span className="saathi-price">MRP <b>{rupees(c.price)}</b>{c.listPrice && <> ({copy.list} {rupees(c.listPrice)})</>}</span>;

export function Answer({ r, lang, copy }: { r: Reply; lang: Lang; copy: Copy }) {
  const d = r.detail;
  return (
    <>
      <p className="whitespace-pre-line">{tappable(r.text)}</p>
      {d && (
        <div className="saathi-detail">
          <div className="flex gap-3"><Photo c={d} size={92} none={copy.noPhoto} /><div className="min-w-0"><p className="font-semibold">{d.name}</p><Price c={d} copy={copy} /></div></div>
          <dl>{d.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
        </div>
      )}
      {r.cards && <ul className="saathi-cards">{r.cards.map((c) => <li key={c.id}><Go href={c.href}><Photo c={c} size={60} none={copy.noPhoto} /><span className="min-w-0"><span className="block font-semibold">{c.name}</span><Price c={c} copy={copy} /></span></Go></li>)}</ul>}
      {r.table && (
        <div className="saathi-table" tabIndex={0} role="region" aria-label={copy.compare}>
          <table data-compare={r.table.head[0] === "" || undefined} style={{ minWidth: r.table.head.length > 3 ? 450 : undefined }}><thead><tr>{r.table.head.map((h, i) => (h ? <th key={i} scope="col">{h}</th> : <td key={i} />))}</tr></thead>
            <tbody>{r.table.rows.map((row, n) => <tr key={n}>{row.map((c, i) => (i === 0 && r.table!.head[0] === "" ? <th key={i} scope="row">{c}</th> : <td key={i}>{c}</td>))}</tr>)}</tbody></table>
        </div>
      )}
      {r.image && <a href={r.image.src} target="_blank" rel="noopener" className="saathi-image"><Image src={r.image.src} alt={r.image.alt} width={819} height={1024} sizes="340px" quality={88} /></a>}
      {r.branches && r.branches.map((b) => (
        <address key={b.city} className="saathi-branch">
          <p className="font-semibold">{b.city}{b.state !== b.city && <span className="font-normal text-muted">, {b.state}</span>}</p><p>{b.address}</p>
          {b.person && <p className="text-muted">{copy.ask}: {b.person}</p>}
          <p className="saathi-reach">{b.phones.map((p) => <a key={p.href} href={p.href}>{p.label}</a>)}{b.email && <a href={`mailto:${b.email}`}>{b.email}</a>}</p>
          <Go href={b.maps} className="saathi-link" label={`${copy.directions}: ${b.city}`}>{copy.directions}</Go>
        </address>
      ))}
      {!!r.links?.length && <p className="saathi-links">{r.links.map((l) => <Go key={l.href + l.label} href={l.href} className="saathi-link">{l.label}</Go>)}</p>}
      {!!r.sources?.length && <p className="saathi-sources">{copy.source}: {r.sources.map((s, i) => <span key={s.url}>{i > 0 && ", "}<a href={s.url} target="_blank" rel="noopener">{s.label}</a></span>)}<br />{copy.checked} {when(r.sources[0].checked, lang)}</p>}
    </>
  );
}
/** What the Copy button puts on the clipboard. */
export const asText = (r: Reply) => [r.text, r.detail && [r.detail.name, ...r.detail.facts.map((f) => `${f.label}: ${f.value}`)].join("\n"), ...(r.cards ?? []).map((c) => `${c.name}: MRP ${rupees(c.price)}${c.listPrice ? ` / ${rupees(c.listPrice)}` : ""}`), ...(r.table ? [r.table.head.join(" | "), ...r.table.rows.map((x) => x.join(" | "))] : []), ...(r.branches ?? []).map((b) => [b.city, b.address, ...b.phones.map((p) => p.label), b.email].filter(Boolean).join(", ")), ...(r.sources ?? []).map((s) => s.url)].filter(Boolean).join("\n");
