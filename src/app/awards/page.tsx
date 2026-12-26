import type { Metadata } from "next";
import Image from "next/image";
import { PageHead } from "@/components/PageHead";
import { pages, type Block } from "@/lib/content";

export const metadata: Metadata = { title: "Awards", description: "Awards and records received by SmartValue Limited.", alternates: { canonical: "/awards" } };
type Img = Extract<Block, { t: "img" }>;
export default function Page() {
  const items: { img: Img; title: string; text: string }[] = [];
  let img: Img | null = null;
  for (const b of pages.awards.blocks) {
    if (b.t === "img") img = b;
    else if (b.t === "h" && img) { items.push({ img, title: b.x === b.x.toUpperCase() ? b.x.toLowerCase().replace(/(^|[\s–-])\w/g, (m) => m.toUpperCase()).replace(/\bMsmecii\b/, "MSMECII").replace(/ Of /g, " of ") : b.x, text: "" }); img = null; }
    else if (b.t === "p" && items.length) items[items.length - 1].text ||= b.x;
  }
  return (
    <>
      <PageHead title="Awards" lead="Recognition for our products, our service and our work in the community." crumbs={[{ label: "Gallery", href: "/events" }]} />
      <div className="wrap section">
        <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((a) => (
            <li key={a.img.src}>
              <div className="flex h-72 items-end justify-center border-b-2 border-gold"><Image src={a.img.src} alt={`${a.title} certificate or trophy`} width={480} height={600} sizes="300px" quality={80} className="max-h-full w-auto max-w-full object-contain" /></div>
              <h2 className="mt-5 text-h3">{a.title}</h2><p className="mt-2 text-muted" dangerouslySetInnerHTML={{ __html: a.text }} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
