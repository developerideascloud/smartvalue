import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Blocks } from "@/components/Blocks";
import { ProductTile } from "@/components/Catalogue";
import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/PageHead";
import { ProductImages } from "@/components/ProductImages";
import { getProducts, priceDifferences, productSlugs, toCard } from "@/lib/content";
import { rupees } from "@/lib/format";
import { CONTACT, LINKS, categoryHref, categoryName } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => productSlugs.map((slug) => ({ slug }));
const find = async (slug: string) => (await getProducts()).find((p) => p.slug === slug);
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find((await params).slug);
  return p ? { title: p.name, description: p.summary || `${p.name} from SmartValue. MRP ${rupees(p.price)}, inclusive of all taxes.`, alternates: { canonical: `/product/${p.slug}` }, openGraph: { images: p.images.slice(0, 1) } } : {};
}
export default async function Page({ params }: Props) {
  const p = await find((await params).slug);
  if (!p) notFound();
  const listed = priceDifferences(await getProducts())[p.slug];
  const category = p.categories[0];
  const related = (await getProducts()).filter((x) => x.id !== p.id && x.categories.includes(category)).slice(0, 4);
  return (
    <>
      <PageHead title={p.name} crumbs={[{ label: "Products", href: "/products" }, { label: categoryName(category), href: categoryHref(category) }]} />
      <div className="wrap grid gap-x-16 gap-y-10 py-10 lg:grid-cols-2 lg:py-16">
        <ProductImages images={p.images} name={p.name} />
        <div>
          {p.summary && <p className="text-lead">{p.summary}</p>}
          <div className="mt-6 border-y border-line py-6 first:mt-0">
            <p className="text-muted">MRP <span className="ml-1 font-display text-4xl text-ink lining-nums">{rupees(p.price)}</span></p>
            <p className="mt-1 text-sm text-muted">Inclusive of all taxes</p>
            {listed && <p className="mt-2 text-sm text-muted">The official price list shows <span className="font-semibold text-ink">{rupees(listed)}</span>. Confirm the price with Smart Care on {CONTACT.tollFree}.</p>}
            {p.sku && <p className="mt-3 text-sm text-muted">Product code <span className="font-semibold text-ink">{p.sku}</span></p>}
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href={LINKS.store} target="_blank" rel="noopener" className="btn">Buy on Smart Direct <Icon name="external" size={17} /></a>
            <a href={CONTACT.tollFreeHref} className="btn btn-quiet"><Icon name="phone" size={17} />Ask Smart Care</a>
          </div>
          {p.blocks.length > 0 && <div className="mt-10"><Blocks blocks={p.blocks} title={p.name} /></div>}
        </div>
      </div>
      {related.length > 0 && (
        <section className="section border-t border-line" aria-labelledby="related">
          <div className="wrap"><h2 id="related" className="text-h2">More in {categoryName(category)}</h2>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">{related.map((r) => <li key={r.id}><ProductTile p={toCard(r)} /></li>)}</ul>
          </div>
        </section>
      )}
    </>
  );
}
