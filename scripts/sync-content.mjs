/**
 * Pulls content from the SmartValue WordPress site into /content as reviewed JSON.
 * Run `npm run sync`, look at the diff, then commit it.
 *
 * Posts are allow-listed by category on purpose: the live site currently carries
 * hundreds of injected gambling posts outside these categories.
 */
import { writeFile, mkdir } from "node:fs/promises";
import { parse, NodeType } from "node-html-parser";

const ORIGIN = "https://smartvalue.biz";
const API = `${ORIGIN}/wp-json`;
const POST_CATEGORIES = ["blog", "achievers"];
const SPAM = /casino|kasino|betting|slots?\b|jackpot|gambl|poker|казино/i;
const PAGES = [
  "about-us", "sales-and-marketing-strategy", "how-to-get-associated", "rewards-and-recognition",
  "offers", "whats-hot", "awards", "events", "trips", "media-coverage", "testimonials",
  "car-achievement", "training-schedule", "csr-activity", "contact", "download-center",
  "privacy-policy", "disclaimer", "faq", "brands", "products-price-list",
];

const get = async (path) => {
  const res = await fetch(`${API}${path}`, { signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json();
};
const decode = (s = "") => parse(`<i>${s}</i>`).textContent.normalize("NFKC").replace(/\s+/g, " ").trim();
const abs = (u = "") => {
  const s = u.trim();
  return s.startsWith("//") ? `https:${s}` : s.startsWith("/") ? ORIGIN + s : s;
};
const esc = (s) => s.replace(/&(?!#?\w+;)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function href(raw = "") {
  let u = raw.trim().replace(/^https?:\/\/(www\.)?smartvalue\.biz(?!\/wp-content)/, "") || "/";
  if (/houseofcosmetics/.test(u)) return "/";
  if (u.includes("recognition-and-rewards")) u = "/smart-opportunity/rewards-and-recognition";
  if (u.startsWith("/wp-content/")) return ORIGIN + u;
  if (u.startsWith("/wp-json/")) return "#";
  return /^(https?:|\/|#|mailto:|tel:)/.test(u) ? u.replace(/(.)\/$/, "$1") : "#";
}

const BLOCK = new Set(["P","DIV","SECTION","UL","OL","TABLE","H1","H2","H3","H4","H5","H6","ARTICLE","FIGURE","BLOCKQUOTE","IFRAME"]);
const isFile = (u = "") => /\.(webp|jpe?g|png|gif)\s*$/i.test(u);

function inline(node) {
  if (node.nodeType === NodeType.TEXT_NODE) return esc(node.textContent.normalize("NFKC").replace(/\s+/g, " "));
  const kids = () => node.childNodes.map(inline).join("");
  switch (node.tagName) {
    case "BR": return "<br>";
    case "STRONG": case "B": return kids().trim() ? `<strong>${kids()}</strong>` : "";
    case "A": {
      const text = kids();
      return text.trim() ? `<a href="${href(node.getAttribute("href")).replace(/"/g, "%22")}">${text}</a>` : "";
    }
    case "SCRIPT": case "STYLE": case "NOSCRIPT": case "IMG": return "";
    default: return kids();
  }
}

function toBlocks(html) {
  const out = [];
  let buf = "";
  const flush = () => {
    const x = buf.replace(/\s+/g, " ").replace(/^(\s|<br>)+|(\s|<br>)+$/g, "");
    buf = "";
    const text = x.replace(/<[^>]+>/g, "").trim();
    if (!text || /^(>\s*)?Home\s*>/.test(text) || /^\W+$/.test(text)) return;
    if (/^Home\s*(&gt;|>)/.test(text)) return;
    out.push({ t: "p", x });
  };
  const image = (img, link) => {
    const thumb = abs(img.getAttribute("src"));
    if (!thumb || thumb.startsWith("data:") || /oval_bg/.test(thumb)) return;
    const item = { src: isFile(link) ? abs(link) : thumb.replace(/-\d{2,4}x\d{2,4}(?=\.\w+$)/, ""), thumb, alt: decode(img.getAttribute("alt") ?? "") };
    if (isFile(link)) {
      const last = out.at(-1);
      if (last?.t === "gallery") last.items.push(item);
      else out.push({ t: "gallery", items: [item] });
    } else out.push({ t: "img", ...item });
  };
  const video = (id, title = "") => id && !out.some((b) => b.t === "video" && b.id === id && b.title === title) && out.push({ t: "video", id, title });

  const walk = (n) => {
    if (n.nodeType === NodeType.TEXT_NODE) { buf += inline(n); return; }
    if (n.nodeType !== NodeType.ELEMENT_NODE) return;
    const tag = n.tagName;
    if (["SCRIPT", "STYLE", "NOSCRIPT", "FORM", "SELECT", "SVG"].includes(tag)) return;
    if (n.getAttribute("data-widget_type") === "video.default") {
      flush();
      const id = JSON.parse(n.getAttribute("data-settings") ?? "{}").youtube_url?.match(/(?:v=|be\/|embed\/|shorts\/)([\w-]{11})/)?.[1];
      return void video(id);
    }
    if (n.classList?.contains("acvideo_item")) {
      flush();
      return void video(n.querySelector(".youtube_player")?.getAttribute("data-id"), decode(n.querySelector("h3")?.innerHTML));
    }
    if (n.classList?.contains("elementor-tab-title") || n.classList?.contains("elementor-accordion-title")) {
      flush();
      const x = decode(n.innerHTML);
      if (x && out.at(-1)?.x !== x) out.push({ t: "h", l: 2, x });
      return;
    }
    if (/^H[1-6]$/.test(tag)) {
      flush();
      const x = decode(n.innerHTML);
      const link = n.querySelector("a")?.getAttribute("href");
      if (x) out.push({ t: "h", l: Math.max(2, Number(tag[1])), x, ...(link && !link.startsWith("#") ? { href: href(link) } : {}) });
      return;
    }
    if (tag === "UL" || tag === "OL") {
      flush();
      const items = n.querySelectorAll("li").map((li) => inline(li).trim()).filter((s) => s.replace(/<[^>]+>/g, "").trim());
      if (items.length) out.push({ t: "list", o: tag === "OL", items });
      return;
    }
    if (tag === "TABLE") {
      flush();
      const rows = n.querySelectorAll("tr").map((tr) => tr.childNodes.filter((c) => /^T[DH]$/.test(c.tagName ?? "")).map((c) => {
        const img = c.querySelector("img");
        return img ? { x: decode(c.innerHTML), img: abs(img.getAttribute("src")) } : { x: decode(c.innerHTML) };
      })).filter((r) => r.some((c) => c.x || c.img));
      if (rows.length) out.push({ t: "table", rows });
      return;
    }
    if (tag === "IMG") { flush(); image(n); return; }
    if (tag === "A" && n.querySelector("img")) { flush(); n.querySelectorAll("img").forEach((i) => image(i, n.getAttribute("href"))); return; }
    if (BLOCK.has(tag)) { flush(); n.childNodes.forEach(walk); flush(); return; }
    if (n.querySelector("p,div,ul,ol,table,img,h1,h2,h3,h4,h5,h6")) { n.childNodes.forEach(walk); return; }
    buf += inline(n);
  };
  parse(html).childNodes.forEach(walk);
  flush();
  return out;
}

const save = (name, data) => writeFile(new URL(`../content/${name}.json`, import.meta.url), JSON.stringify(data, null, 1) + "\n");

await mkdir(new URL("../content", import.meta.url), { recursive: true });
const [cats, terms, pagesRaw] = await Promise.all([
  get("/wp/v2/categories?per_page=100&_fields=id,slug"),
  get("/wc/store/v1/products/categories?per_page=100"),
  get(`/wp/v2/pages?per_page=100&slug=${PAGES.join(",")}&_fields=slug,title,content,modified`),
]);

const productLists = await Promise.all(terms.map(async (c) => ({ slug: c.slug, items: await get(`/wc/store/v1/products?category=${c.id}&per_page=100`) })));
const products = new Map();
for (const { slug, items } of productLists) for (const p of items) {
  const prev = products.get(p.id);
  if (prev) { prev.categories.push(slug); continue; }
  products.set(p.id, {
    id: p.id, slug: p.slug, name: decode(p.name).replace(/\s+[–-]\s+/g, " – "), sku: p.sku, categories: [slug],
    price: Number(p.prices.price) / 10 ** p.prices.currency_minor_unit,
    images: p.images.map((i) => abs(i.src)),
    summary: decode(p.short_description), blocks: toBlocks(p.description),
  });
}
await save("products", [...products.values()].sort((a, b) => b.id - a.id));

const ids = cats.filter((c) => POST_CATEGORIES.includes(c.slug));
const posts = (await get(`/wp/v2/posts?per_page=100&categories=${ids.map((c) => c.id).join(",")}&_embed=wp:featuredmedia`))
  .filter((p) => !SPAM.test(p.title.rendered + p.slug))
  .map((p) => ({
    slug: p.slug, title: decode(p.title.rendered), date: p.date.slice(0, 10),
    category: ids.find((c) => p.categories.includes(c.id)).slug,
    image: p._embedded?.["wp:featuredmedia"]?.[0]?.source_url ?? null,
    excerpt: decode(p.excerpt.rendered).replace(/\s*(\[…\]|…|\.\.\.).*$/, "…"), blocks: toBlocks(p.content.rendered),
  }));
await save("posts", posts);

const pages = pagesRaw.map((p) => [p.slug, { title: decode(p.title.rendered), modified: p.modified, blocks: toBlocks(p.content.rendered) }]);
// The car achievement list is paginated in the theme, so the API only returns its first page.
const cars = pages.find(([slug]) => slug === "car-achievement")[1];
cars.blocks = cars.blocks.filter((b) => b.t === "video" || b.t === "h");
const more = await Promise.all([2, 3, 4, 5, 6, 7, 8].map(async (n) => {
  const res = await fetch(`${ORIGIN}/car-achievement/page/${n}/`, { signal: AbortSignal.timeout(60_000) });
  return res.ok ? parse(await res.text()).querySelectorAll(".acvideo_item") : [];
}));
for (const item of more.flat()) {
  const id = item.querySelector(".youtube_player")?.getAttribute("data-id");
  if (id && !cars.blocks.some((b) => b.id === id)) cars.blocks.push({ t: "video", id, title: decode(item.querySelector("h3")?.innerHTML) });
}
// Videos that YouTube has removed have no thumbnail; leave them out.
const videoIds = [...new Set(pages.flatMap(([, p]) => p.blocks.flatMap((b) => (b.t === "video" ? b.id : []))))];
const gone = new Set((await Promise.all(videoIds.map(async (id) => {
  const res = await fetch(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`, { method: "HEAD" }).catch(() => null);
  return res?.status === 404 ? id : null;
}))).filter(Boolean));
for (const [, p] of pages) p.blocks = p.blocks.filter((b) => b.t !== "video" || !gone.has(b.id));
if (gone.size) console.log("removed dead videos:", [...gone].join(", "));
await save("pages", Object.fromEntries(pages));
console.log(`products ${products.size}, posts ${posts.length}, pages ${pagesRaw.length}/${PAGES.length}`);
