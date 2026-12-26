import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Blocks } from "@/components/Blocks";
import { Icon } from "@/components/Icon";
import { PageHead, type Crumb } from "@/components/PageHead";
import { VideoCard } from "@/components/Video";
import { VideoGrid } from "@/components/VideoGrid";
import { pages, posts, type Block } from "@/lib/content";
import { longDate, plain } from "@/lib/format";
import { CONTACT, SPL17, LINKS, isActive } from "@/lib/site";

const GALLERY: Crumb = { label: "Gallery", href: "/events" };
const OFFERS: Crumb = { label: "Offers", href: "/offers" };
type Config = { title: string; lead?: string; crumbs?: Crumb[]; covers?: boolean };
/** Pages whose body comes straight from the CMS. */
const PAGES: Record<string, Config> = {
  offers: { title: "Offers", lead: "Current combos with their codes and MRP." },
  "whats-hot": { title: "What’s Hot", crumbs: [OFFERS] },
  events: { title: "Events", lead: "Celebrations and summits, from Lakshya to Vijayee Bhav.", covers: true },
  trips: { title: "International and Domestic Trips", crumbs: [GALLERY], covers: true },
  "media-coverage": { title: "Media Coverage", crumbs: [GALLERY], covers: true },
  testimonials: { title: "Testimonials", lead: "Leaders speak in their own words.", crumbs: [GALLERY] },
  "car-achievement": { title: "Car Achievement", crumbs: [GALLERY] },
  "training-schedule": { title: "Training Schedule", lead: "Times and topics for the current fortnight." },
  "csr-activity": { title: "CSR Activity", lead: "Blood donation, plantation, road safety, water conservation and more.", covers: true },
  "download-center": { title: "Download Center", lead: "Magazines, catalogues, certificates and forms." },
  "delisted-direct-seller": { title: "Delisted Direct Seller" },
  "privacy-policy": { title: "Privacy Policy" },
  disclaimer: { title: "Disclaimer" },
  faq: { title: "Frequently Asked Questions" },
};

/** Leaders beside their videos, instead of a heading above every pair. */
function Testimonials({ blocks }: { blocks: Block[] }) {
  const groups: { name: string; videos: string[] }[] = [];
  for (const b of blocks) {
    if (b.t === "h") groups.push({ name: b.x, videos: [] });
    else if (b.t === "video") groups.at(-1)?.videos.push(b.id);
  }
  return (
    <ul className="border-t border-line">
      {groups.filter((g) => g.videos.length).map((g) => {
        const [name, rank] = g.name === "Testimonials" ? ["SmartValue Limited", "Emerald and above meet, Kolkata"] : g.name.split(/\s*-\s*/);
        return (
          <li key={g.name} className="grid gap-x-10 gap-y-5 border-b border-line py-9 lg:grid-cols-[1fr_2fr]">
            <div><h2 className="text-h3">{name.replace(/\.(?=\S)/, ". ")}</h2>{rank && <p className="mt-1 text-muted">{rank}</p>}</div>
            <div className="grid gap-6 sm:grid-cols-2">{g.videos.map((id, i) => <VideoCard key={id} id={id} title={`${name}, video ${i + 1}`} hideTitle sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw" />)}</div>
          </li>
        );
      })}
    </ul>
  );
}

/** One row per document, with links that say what they download. */
function Downloads({ blocks }: { blocks: Block[] }) {
  const rows: { title: string; links: { label: string; href: string }[] }[] = [];
  for (const b of blocks) {
    if (b.t === "h") { rows.push({ title: b.x.replace("SmartValue SmartPulse", "SmartPulse").replace("CELEBRATION DIARIES", "Celebration Diaries"), links: [] }); continue; }
    const row = rows.at(-1);
    const source = b.t === "p" ? [b.x] : b.t === "list" ? b.items : [];
    if (row) for (const x of source) for (const m of x.matchAll(/<a href="([^"]+)">(.*?)<\/a>/g)) {
      const type = m[1].match(/\.(pdf|jpe?g|png|mp3|docx?|xlsx?|zip)$/i)?.[1].toUpperCase() ?? "file";
      const said = plain(m[2]).replace(/click here( to download)?( the)?|^here$|^download$/gi, "").replace(/\.$/, "").trim();
      row.links.push({ href: m[1], label: said && said.toLowerCase() !== type.toLowerCase() ? `${said} (${type})` : `Download ${type}` });
    }
  }
  return (
    <ul className="max-w-5xl border-t border-line">
      {rows.filter((r) => r.links.length).map((r, i) => (
        <li key={i} className="grid gap-x-10 gap-y-3 border-b border-line py-6 md:grid-cols-[1fr_1fr] md:items-baseline">
          <h2 className="text-h3">{r.title}</h2>
          <ul className="flex flex-wrap gap-x-7 gap-y-1">{r.links.map((l) => <li key={l.href + l.label}><a href={l.href} target="_blank" rel="noopener" aria-label={`${l.label}: ${r.title}`} className="link inline-flex min-h-11 items-center gap-2"><Icon name="file" size={17} className="flex-none text-forest" />{l.label}</a></li>)}</ul>
        </li>
      ))}
    </ul>
  );
}

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => [...Object.keys(PAGES), ...posts.map((p) => p.slug)].map((slug) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  return { title: post?.title ?? PAGES[slug]?.title, description: post?.category === "blog" ? post.excerpt : PAGES[slug]?.lead, alternates: { canonical: `/${slug}` }, ...(post?.image && { openGraph: { images: [post.image] } }) };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (post) {
    const blog = post.category === "blog";
    return (
      <article>
        <PageHead title={post.title} crumbs={[blog ? { label: "Blog", href: "/blog" } : { label: "Achievers", href: "/achievers" }]}><p className="mt-4 text-muted"><time dateTime={post.date}>{longDate(post.date)}</time></p></PageHead>
        <div className={`wrap py-12 lg:py-16 ${blog ? "max-w-[860px]" : ""}`}>
          {blog && post.image && <Image src={post.image} alt="" width={1200} height={675} sizes="(min-width: 860px) 780px, 92vw" quality={80} loading="eager" className="mb-10 h-auto w-full rounded-sm" />}
          <Blocks blocks={post.blocks} title={post.title} />
        </div>
      </article>
    );
  }
  const c = PAGES[slug];
  if (!c) notFound();
  const page = pages[slug];
  return (
    <>
      <PageHead title={c.title} lead={c.lead} crumbs={c.crumbs}>
        {slug === "offers" && isActive(SPL17) && <a href={LINKS.splPdf} target="_blank" rel="noopener" className="btn mt-7">Open the SPL 17 offer PDF</a>}
      </PageHead>
      <div className="wrap py-12 lg:py-20">
        {page && slug === "testimonials" ? <Testimonials blocks={page.blocks} />
          : page && slug === "car-achievement" ? <VideoGrid label={c.title} videos={page.blocks.flatMap((b) => b.t === "video" ? [{ id: b.id, title: b.title }] : [])} />
          : page && slug === "download-center" ? <Downloads blocks={page.blocks} />
          : page
          ? <Blocks blocks={page.blocks} title={c.title} dropCovers={c.covers} />
          : <p className="prose-sv text-lead">No direct sellers are listed here at present. To check the status of a Smart ID, call Smart Care on <a href={CONTACT.tollFreeHref}>{CONTACT.tollFree}</a>.</p>}
      </div>
    </>
  );
}
