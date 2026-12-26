import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Brands } from "@/components/Brands";
import { Hero } from "@/components/Hero";
import { Awards } from "@/components/home/Awards";
import { Saathi } from "@/components/assistant/Saathi";
import { BackToTop } from "@/components/home/BackToTop";
import { BrandJourney } from "@/components/home/BrandJourney";
import { Catalogue } from "@/components/home/Catalogue";
import { CategoryExplorer } from "@/components/home/CategoryExplorer";
import { Featured } from "@/components/home/Featured";
import { HomeJourney } from "@/components/home/HomeJourney";
import { HomeMotion } from "@/components/home/HomeMotion";
import { Showcase } from "@/components/home/Showcase";
import { Stories } from "@/components/home/Stories";
import { Arrow, Mask } from "@/components/home/ui";
import { Videos } from "@/components/home/Videos";
import { OfferTabs } from "@/components/OfferTabs";
import { Popup } from "@/components/Popup";
import { OFFICES } from "@/lib/branches";
import { getProducts, priceDifferences } from "@/lib/content";
import { FEATURED, RANGES, STORIES, VIDEO_PRODUCTS, type Mini } from "@/lib/discover";
import { HOME_AWARDS } from "@/lib/home";
import { CATEGORIES, LINKS, WORLD, categoryHref } from "@/lib/site";
import "./home.css";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [lead, ...world] = WORLD;
  const products = await getProducts();
  const listed = priceDifferences(products);
  const mini = (slug: string): Mini => { const p = products.find((x) => x.slug === slug)!; return { slug, name: p.name, price: p.price, listPrice: listed[slug], image: p.images[0] ?? null }; };
  const counts = Object.fromEntries(RANGES.map((r) => [r.slug, products.filter((p) => p.categories.includes(r.slug)).length]));
  const featured = FEATURED.map((f) => {
    const p = products.find((x) => x.slug === f.slug)!;
    const c = CATEGORIES.find((x) => p.categories.includes(x.slug))!;
    const near = products.filter((x) => x.slug !== p.slug && x.categories.includes(c.slug) && x.images.length).sort((a, b) => Math.abs(a.price - p.price) - Math.abs(b.price - p.price)).slice(0, 3);
    return { ...f, ...mini(f.slug), sku: p.sku, category: c.name, href: categoryHref(c.slug), related: near.map((x) => mini(x.slug)) };
  });
  const minis = Object.fromEntries([...new Set(Object.values(VIDEO_PRODUCTS).flat())].map((s) => [s, mini(s)]));
  return (
    <div className="home">
      <h1 className="sr-only">SmartValue, a direct selling company in India for wellness, personal care, agriculture, home and education</h1>
      <Hero />
      <Brands />
      <CategoryExplorer counts={counts} total={products.length} />
      <Showcase />
      <section aria-labelledby="featured-title" className="section bg-white"><div className="wrap"><Featured items={featured} /><Catalogue /></div></section>

      <section aria-labelledby="about-title" className="section overflow-hidden">
        <div className="wrap grid items-center gap-x-16 gap-y-12 lg:grid-cols-[7fr_5fr]">
          <div className="relative pb-[14%]">
            <span aria-hidden="true" className="absolute top-6 right-[4%] bottom-[8%] left-[30%] border border-gold" />
            <div className="relative mr-[8%]"><div className="aspect-[3/2] overflow-hidden rounded-sm" data-unveil="left">
              <Image src="/images/home/world/stage-kolkata.webp" alt="SmartValue leaders on stage at Vijayee Bhav 2026, Netaji Subhash Chandra Bose Indoor Stadium, Kolkata" width={2560} height={1707} sizes="(min-width: 1440px) 720px, (min-width: 1024px) 52vw, 92vw" quality={88} data-drift="4" className="h-full w-full object-cover" />
            </div></div>
            <div className="absolute right-0 bottom-0 w-[46%]"><div className="overflow-hidden border-[6px] border-ivory md:border-8" data-unveil="bottom">
              <Image src="/images/home/world/lamp-lighting.webp" alt="Lamp lighting at the 1000 weeks celebration, JW Marriott, Mumbai" width={1600} height={1067} sizes="(min-width: 1440px) 360px, (min-width: 1024px) 26vw, 46vw" quality={88} data-drift="2" className="h-auto w-full" />
            </div></div>
          </div>
          <div>
            <h2 id="about-title" className="text-h2"><Mask>About SmartValue</Mask></h2>
            <p className="mt-6 text-lead">We believe that good health is the start of a good livelihood. Since its inception, SmartValue has worked to bring top-quality products to consumers at affordable prices.</p>
            <p className="mt-4 text-muted">Our range covers health and wellness, personal and beauty care, home care, lifestyle, agriculture, and educational books and DVDs.</p>
            <dl className="mt-7">
              {([[25, "", "years", "celebrated with associates in Gurgaon and Kolkata"], [500, "", "cities", "in the SmartValue network across India"], [100, "+", "products", "chosen for quality and value for money"]] as const).map(([n, plus, unit, text]) => (
                <div key={unit} className="relative grid grid-cols-[9.75rem_1fr] sm:grid-cols-[13.5rem_1fr] items-center gap-5 py-3.5">
                  <span aria-hidden="true" data-rule className="absolute inset-x-0 top-0 block h-px bg-gold/70" />
                  <dt className="flex items-baseline gap-2 font-display text-forest"><span className="sr-only">{n}{plus} {unit}</span><span aria-hidden="true" className="text-[clamp(2.25rem,1.8rem+1.4vw,3.125rem)] leading-none tabular-nums"><span data-count={n}>{n}</span>{plus}</span><span aria-hidden="true" className="text-lg">{unit}</span></dt>
                  <dd className="text-muted">{text}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href="/about-us" data-magnetic className="btn">Read our story</Link>
              <a href={LINKS.iso} target="_blank" rel="noopener" className="link py-2">ISO 9001:2015 certificate</a>
            </div>
          </div>
        </div>
        <div className="wrap"><BrandJourney /></div>
      </section>

      <HomeJourney />
      <Awards />
      <OfferTabs />
      <Videos minis={minis} />
      <Stories minis={minis} stats={[{ value: OFFICES.length, label: "branch offices" }, { value: HOME_AWARDS.length, label: "awards and records" }, { value: STORIES.flatMap((g) => g.items).length, label: "filmed stories" }]} />

      <section aria-labelledby="world-title" className="section bg-sage">
        <div className="wrap">
          <h2 id="world-title" className="text-h2"><Mask>SmartValue World</Mask></h2>
          <div className="mt-8 grid gap-x-14 gap-y-10 md:mt-10 lg:grid-cols-[6fr_5fr]">
            <Link href={lead.href} className="zoom group block">
              <span className="block overflow-hidden rounded-sm"><span className="block aspect-[5/4] overflow-hidden" data-unveil="top"><Image src={lead.image} alt={lead.alt} width={1280} height={1024} sizes="(min-width: 1440px) 695px, (min-width: 1024px) 50vw, 92vw" quality={88} className="zoom-img h-full w-full object-cover" /></span></span>
              <span className="mt-5 flex items-center justify-between gap-4 text-forest"><span><span className="block font-display text-[clamp(1.625rem,1.35rem+1.2vw,2.5rem)] leading-tight text-ink">{lead.title}</span><span className="mt-1 block text-muted">{lead.text}</span></span><Arrow /></span>
            </Link>
            <ul className="flex flex-col" data-grid>
              {world.map((w) => (
                <li key={w.href} className="flex flex-1">
                  <Link href={w.href} className="entry group grid w-full grid-cols-[112px_1fr] items-center gap-5 py-6 sm:grid-cols-[200px_1fr_auto] sm:gap-7">
                    <span className="thumb block aspect-video overflow-hidden rounded-sm bg-white"><Image src={w.image} alt={w.alt} width={640} height={360} sizes="200px" quality={88} className="h-full w-full object-cover object-top" /></span>
                    <span className="shift"><span className="block font-display text-[clamp(1.25rem,1.1rem+0.7vw,1.625rem)] leading-tight">{w.title}</span><span className="mt-1.5 block text-muted">{w.text}</span></span>
                    <Arrow className="hidden text-forest sm:inline-grid" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <Popup />
      <BackToTop />
      <Saathi />
      <HomeMotion />
    </div>
  );
}
