import type { MetadataRoute } from "next";
import { posts, productSlugs } from "@/lib/content";
import { CATEGORIES, NAV, categoryHref } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const urls = new Set(["/", ...NAV.flatMap((n) => [n.href, ...(n.children ?? []).map((c) => c.href)]), "/blog", "/faq", "/download-center", "/delisted-direct-seller", "/privacy-policy", "/disclaimer",
    ...CATEGORIES.map((c) => categoryHref(c.slug)), ...productSlugs.map((s) => `/product/${s}`), ...posts.map((p) => `/${p.slug}`)]);
  return [...urls].map((u) => ({ url: `https://smartvalue.biz${u === "/" ? "" : u}` }));
}
