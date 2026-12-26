import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Catalogue } from "@/components/Catalogue";
import { PageHead } from "@/components/PageHead";
import { getProducts, toCard } from "@/lib/content";
import { CATEGORIES } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const name = CATEGORIES.find((c) => c.slug === slug)?.name;
  return { title: name, description: `SmartValue ${name} products with MRP, inclusive of all taxes.`, alternates: { canonical: `/product-category/${slug}` } };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) notFound();
  const products = (await getProducts()).filter((p) => p.categories.includes(slug));
  return <><PageHead title={category.name} crumbs={[{ label: "Products", href: "/products" }]} /><Catalogue key={slug} products={products.map(toCard)} category={slug} /></>;
}
