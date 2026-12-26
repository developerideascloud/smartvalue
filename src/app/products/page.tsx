import type { Metadata } from "next";
import { Catalogue } from "@/components/Catalogue";
import { PageHead } from "@/components/PageHead";
import { getProducts, toCard } from "@/lib/content";

export const metadata: Metadata = { title: "Products", description: "Browse every SmartValue product by category and brand, with MRP inclusive of all taxes.", alternates: { canonical: "/products" } };
export default async function Page() {
  const products = await getProducts();
  return <><PageHead title="Products" lead="Wellness, personal care, agriculture, food, home care, lifestyle and education." /><Catalogue products={products.map(toCard)} /></>;
}
