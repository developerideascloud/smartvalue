import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { pages } from "@/lib/content";

export const metadata: Metadata = { title: "Brands", description: "Nourish, Nurture, Naturals, Agroveera, Agrolizer and the other SmartValue brands.", alternates: { canonical: "/brands" } };
const MATCH: [RegExp, string, string?][] = [
  [/Nourish/, "Nourish", "/products?brand=Nourish"], [/Nurture/, "Nurture", "/products?brand=Nurture"], [/Naturals/, "Naturals", "/products?brand=Naturals"],
  [/agroveera/i, "Agroveera", "/products?brand=Agroveera"], [/agrol/i, "Agrolizer", "/products?brand=Agrolizer"], [/shop/i, "Smart Shoppe"], [/Lemart/, "LeMart"], [/SmartAgro/, "AgroSmart", "/product-category/agriculture"], [/podcast/, "Smart Podcast"],
];
export default function Page() {
  const items = pages.brands.blocks.flatMap((b) => b.t === "gallery" ? b.items : []);
  return (
    <>
      <PageHead title="Our brands" />
      <div className="wrap py-12 lg:py-16">
        <ul className="grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {items.map((i) => {
            const [, name, href] = MATCH.find(([re]) => re.test(i.src.split("/").pop()!)) ?? [null, "SmartValue brand"];
            const body = <><Image src={i.src} alt={`${name} logo`} width={600} height={400} sizes="(min-width: 1024px) 30vw, 92vw" quality={80} className="h-48 w-full object-contain" /><span className="mt-4 block font-semibold">{href ? <span className="link">View {name} products</span> : name}</span></>;
            return <li key={i.src} className="bg-white p-8 text-center">{href ? <Link href={href} className="block">{body}</Link> : body}</li>;
          })}
        </ul>
      </div>
    </>
  );
}
