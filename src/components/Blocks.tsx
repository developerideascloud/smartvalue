import Image from "next/image";
import Link from "next/link";
import type { Block } from "@/lib/content";
import { rupees } from "@/lib/format";
import { DataTable } from "./DataTable";
import { Gallery } from "./Gallery";
import { VideoCard } from "./Video";

const html = (x: string) => ({ __html: x }); // built by scripts/sync-content.mjs, which emits only a, strong and br
const caps = (s: string) => (s === s.toUpperCase() && /[A-Z]{4}/.test(s) ? (s.charAt(0) + s.slice(1).toLowerCase()).replace(/smartvalue/gi, "SmartValue").replace(/\biba\b/gi, "IBA") : s);

/** Renders synced WordPress content in the site's own typography. */
export function Blocks({ blocks, title, dropCovers = false }: { blocks: Block[]; title: string; dropCovers?: boolean }) {
  const out: React.ReactNode[] = [];
  let heading = title;
  let hasH2 = false;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    switch (b.t) {
      case "h": {
        if (b.x.toLowerCase() === title.toLowerCase()) break;
        heading = b.x;
        if (b.href) { out.push(<p key={i} className="mt-5"><Link href={b.href} className="btn btn-quiet">{b.x}</Link></p>); break; }
        const Tag = b.l <= 2 || !hasH2 ? "h2" : "h3";
        hasH2 = true;
        out.push(<Tag key={i} className={b.l <= 2 ? "mt-14 text-[clamp(1.625rem,1.3rem+1.2vw,2.375rem)] leading-tight first:mt-0" : "mt-9 text-h3 first:mt-0"}>{caps(b.x)}</Tag>);
        break;
      }
      case "p": {
        // WordPress authors use a fully bold paragraph as a heading; give it real heading semantics.
        const bold = b.x.match(/^<strong>([^<]{3,90})<\/strong>$/);
        if (bold) {
          const Tag = hasH2 ? "h3" : "h2";
          hasH2 = true;
          out.push(<Tag key={i} className="mt-9 text-h3 first:mt-0" dangerouslySetInnerHTML={html(caps(bold[1]).replace(/:\s*$/, ""))} />);
          break;
        }
        out.push(<p key={i} className="prose-sv mt-4 first:mt-0" dangerouslySetInnerHTML={html(b.x)} />); break;
      }
      case "list": {
        const L = b.o ? "ol" : "ul";
        out.push(<L key={i} className={`prose-sv mt-4 grid gap-2 pl-5 marker:text-forest ${b.o ? "list-decimal" : "list-disc"}`}>{b.items.map((x, j) => <li key={j} dangerouslySetInnerHTML={html(x)} />)}</L>);
        break;
      }
      case "table": {
        let rows = b.rows;
        let caption = heading;
        if (rows[0].filter((c) => c.x).length === 1 && rows.length > 2) { caption = rows[0].find((c) => c.x)!.x; rows = rows.slice(1); }
        const [head, ...body] = rows;
        const priced = /mrp/i.test(head.at(-1)?.x ?? "");
        const data = !priced ? body : body.map((r) => {
          const n = Number(r[r.length - 1].x.replace(/,/g, ""));
          return n ? [...r.slice(0, -1), { x: rupees(n) }] : r;
        });
        out.push(
          <section key={i} className="mt-10 first:mt-0">
            {caption !== heading && <h2 className="mb-5 text-[clamp(1.5rem,1.25rem+1vw,2.125rem)] leading-tight">{caps(caption)}</h2>}
            <DataTable label={caption} head={head.map((c) => c.x.replace(/_/g, " "))} rows={data} numericLast={priced} />
          </section>,
        );
        break;
      }
      case "gallery": {
        const items = dropCovers && b.items.length > 1 ? b.items.slice(1) : b.items;
        out.push(<div key={i} className="mt-6 first:mt-0"><Gallery items={items} label={heading} /></div>);
        break;
      }
      case "img":
        out.push(<Image key={i} src={b.src} alt={b.alt || heading} width={1200} height={900} sizes="(min-width: 1024px) 800px, 92vw" quality={80} className="mt-8 h-auto w-full max-w-[800px] rounded-sm" />);
        break;
      case "video": {
        const run = [b];
        while (blocks[i + 1]?.t === "video") run.push(blocks[++i] as typeof b);
        out.push(
          <ul key={i} className={`mt-6 grid gap-x-6 gap-y-9 first:mt-0 sm:grid-cols-2 ${run.length > 1 ? "lg:grid-cols-3" : "lg:max-w-[1000px] lg:grid-cols-1"}`}>
            {run.map((v, j) => <li key={v.id + j}><VideoCard id={v.id} title={v.title} sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw" /></li>)}
          </ul>,
        );
        break;
      }
    }
  }
  return <>{out}</>;
}
