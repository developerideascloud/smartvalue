/** Homepage-only content. Years are the ones printed on each certificate or trophy. */
import type { Video } from "./site";
import { VIDEOS } from "./site";

export const HOME_AWARDS = [
  { src: "pride-of-bharat", w: 1072, h: 1600, year: "2024", title: "Pride of Bharat Award", text: "For providing value for money products in India." },
  { src: "aatma-nirbhar", w: 1199, h: 1600, year: "2021", title: "Aatma-Nirbhar Bharat Awards", text: "The best innovative brand in health and wellness." },
  { src: "dynergic", w: 1036, h: 1240, year: "2025", title: "Dynergic Award", text: "India’s most trusted wellness company of the year." },
  { src: "record-helmet", w: 1179, h: 1600, year: "2018", title: "Indian World Record: largest helmet with humans", text: "Presented for a formation that involved 8,000 students." },
  { src: "record-water", w: 1179, h: 1600, year: "2019", title: "Indian World Record: Save Water, Save Yourselves", text: "Recognised for its water conservation campaign." },
  { src: "worlds-greatest-brands", w: 1500, h: 1077, year: "2017–18", title: "World’s Greatest Brands", text: "Awarded as World’s Greatest Brands of the Year." },
  { src: "best-msme", w: 1418, h: 1600, year: "2019", title: "India’s 5000 Best MSME Award", text: "Awarded as one of India’s 5000 best MSMEs." },
  { src: "covid-warriors", w: 1424, h: 1069, year: "2020", title: "Covid Warriors Award", text: "For best services in healthcare supplements and products." },
  { src: "make-in-india", w: 1394, h: 1600, year: "2020", title: "Make in India Emerging Leader", text: "Winner of Make in India Emerging Leader 2020." },
  { src: "signature-brands", w: 1500, h: 1595, year: "2020", title: "India’s Signature Brands", text: "Recognised among India’s Signature Brands." },
  { src: "ghp", w: 1500, h: 1188, year: "2019", title: "GHP Fitness and Nutrition Award", text: "Best health and wellness product retailer, New Delhi." },
  { src: "greetech", w: 1500, h: 1552, year: "2020", title: "MSMECCII Greetech Asia Award", text: "Presented by the MSME Chamber of Commerce and Industry of India." },
] as const;

/** Trimmed originals. `h` is the display height in px that makes each mark carry the same visual weight. */
export const HOME_BRANDS = [
  { name: "Nourish", src: "/images/home/brands/nourish.webp", w: 900, h: 232, href: "/products?brand=Nourish", size: 46 },
  { name: "Nurture", src: "/images/home/brands/nurture.webp", w: 900, h: 558, href: "/products?brand=Nurture", size: 82 },
  { name: "Agroveera Plus", src: "/images/home/brands/agroveera-plus.webp", w: 772, h: 290, href: "/products?brand=Agroveera", size: 54 },
  { name: "Smart Kavach", src: "/images/home/brands/smart-kavach.webp", w: 900, h: 152, href: "/products?brand=Smart+Kavach", size: 34 },
  { name: "Agrolizer 82", src: "/images/home/brands/agrolizer-82.webp", w: 900, h: 88, href: "/products?brand=Agrolizer", size: 21 },
  { name: "AgroSmart", src: "/images/brands/agrosmart.webp", w: 253, h: 96, href: "/product-category/agriculture", size: 62 },
  { name: "LeMart", src: "/images/home/brands/lemart.webp", w: 900, h: 452, href: "/brands", size: 64 },
  { name: "Smart Podcast", src: "/images/home/brands/smart-podcast.webp", w: 812, h: 900, href: "/brands", size: 92 },
] as const;

/** Quiet accents picked from each category photograph. */
export const CATEGORY_ACCENT: Record<string, string> = {
  "health-and-wellness": "#4f7f5b", "personal-care": "#c77f6d", agriculture: "#7f9a3c", "food-and-beverages": "#b9502f",
  "home-care": "#4c86a8", lifestyle: "#7a4a3a", "nourish-beauty-care": "#b9869a", "educational-books-dvds": "#8a7a4d",
};

/** Lengths as reported by YouTube. */
const SECONDS: Record<string, number> = {
  "9n5449Bv6-M": 268, l1ZyoWmmxUA: 180, Geote7cW4Ac: 60, v97No1MA3As: 607, xqiflvdBnF4: 82, vQpVeuMzfw8: 64,
  WLNfNeXH5ew: 33, MEys2GFX__k: 31, PY7Q65PRG2Y: 21, RAimctLPoH4: 53, aEdyKCFzioI: 45,
};
const HD_STILL = new Set(["WLNfNeXH5ew", "RAimctLPoH4"]);
export type HomeVideo = Video & { group: string; time: string; image: string };
const toVideo = (v: Video, group: string): HomeVideo => ({
  ...v, group, time: `${Math.floor(SECONDS[v.id] / 60)}:${String(SECONDS[v.id] % 60).padStart(2, "0")}`,
  image: HD_STILL.has(v.id) ? `/images/home/video/${v.id}.webp` : `/images/video/${v.id}.webp`,
});
const groups = VIDEOS.map((g) => ({ id: g.id, title: g.title, items: g.items.map((v) => toVideo(v, g.title)) }));
/** "All" lists each video once: the corporate film sits in two categories with the same address. */
const all = groups.flatMap((g) => g.items).filter((v, i, a) => a.findIndex((o) => o.id === v.id) === i);
export const VIDEO_TABS = [{ id: "all", title: "All videos", items: all }, ...groups];
