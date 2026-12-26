import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Blocks } from "@/components/Blocks";
import { PageHead } from "@/components/PageHead";
import { Icon } from "@/components/Icon";
import { pages, type Block } from "@/lib/content";
import { INCOME_NOTE, LINKS } from "@/lib/site";

const TITLES: Record<string, string> = {
  "sales-and-marketing-strategy": "Sales and Marketing Strategy",
  "how-to-get-associated": "How to Get Associated",
  "rewards-and-recognition": "Rewards and Recognition",
};
/** The rewards page lists every rank with its criteria; each rank becomes one expandable row. */
function splitRanks(blocks: Block[]) {
  const from = blocks.findIndex((b) => b.t === "h" && /^reward and recognition$/i.test(b.x));
  if (from < 0) return { intro: blocks, ranks: [] };
  const ranks: { name: string; body: Block[] }[] = [];
  for (const b of blocks.slice(from + 1)) {
    if (b.t === "h" && b.l <= 4) ranks.push({ name: b.x.charAt(0) + b.x.slice(1).toLowerCase(), body: [] });
    else ranks.at(-1)?.body.push(b);
  }
  return { intro: blocks.slice(0, from), ranks: ranks.filter((r) => r.body.length) };
}

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(TITLES).map((slug) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: TITLES[slug], alternates: { canonical: `/smart-opportunity/${slug}` } };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!TITLES[slug]) notFound();
  const { intro, ranks } = splitRanks(pages[slug].blocks);
  return (
    <>
      <PageHead title={TITLES[slug]} crumbs={[{ label: "Smart Opportunity", href: "/smart-opportunity" }]} />
      <div className="wrap grid gap-x-16 gap-y-12 py-12 lg:grid-cols-[1fr_340px] lg:py-20">
        <div className="min-w-0">
          <Blocks blocks={intro} title={TITLES[slug]} />
          {ranks.length > 0 && (
            <section className="mt-14" aria-labelledby="ranks">
              <h2 id="ranks" className="text-h2">Ranks and what each one earns</h2>
              <div className="mt-6 border-t border-line">
                {ranks.map((r, i) => (
                  <details key={r.name + i} className="group border-b border-line">
                    <summary className="flex min-h-16 list-none items-center justify-between gap-4 font-display text-h3 hover:text-forest [&::-webkit-details-marker]:hidden">{r.name}<Icon name="down" className="flex-none transition-transform group-open:rotate-180" /></summary>
                    <div className="pb-8"><Blocks blocks={r.body} title={r.name} /></div>
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>
        <aside className="border-t-2 border-gold bg-sage p-7 lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-h3">Before you join</h2><p className="mt-3 text-[0.9375rem]">{INCOME_NOTE}</p>
          <a href={LINKS.register} className="btn mt-6 w-full">Register</a>
        </aside>
      </div>
    </>
  );
}
