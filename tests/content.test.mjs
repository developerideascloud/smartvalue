import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";

const read = (n) => JSON.parse(readFileSync(new URL(`../content/${n}.json`, import.meta.url), "utf8"));
const products = read("products"), posts = read("posts"), pages = read("pages");
const all = JSON.stringify({ products, posts, pages });

test("no injected gambling content reaches the site", () => {
  assert.doesNotMatch(all, /casino|kasino|jackpot|betting|казино/i);
  assert.ok(posts.every((p) => ["blog", "achievers"].includes(p.category)));
});
test("synced markup contains only safe tags and links", () => {
  const tags = new Set([...all.matchAll(/<\/?([a-z][a-z0-9]*)/gi)].map((m) => m[1].toLowerCase()));
  assert.deepEqual([...tags].filter((t) => !["a", "strong", "br"].includes(t)), []);
  assert.doesNotMatch(all, /javascript:|houseofcosmetics/i);
});
test("every product has a unique slug, a price and a category", () => {
  assert.equal(new Set(products.map((p) => p.slug)).size, products.length);
  for (const p of products) assert.ok(p.name && p.price > 0 && p.categories.length, p.slug);
});
test("local images named in site data exist", () => {
  const src = readFileSync(new URL("../src/lib/site.ts", import.meta.url), "utf8");
  for (const [, path] of src.matchAll(/"(\/images\/[^"$]+)"/g)) assert.ok(existsSync(new URL(`../public${path}`, import.meta.url)), path);
  for (const [, id] of src.matchAll(/banner\("([\w-]+)"/g)) for (const s of ["", "-phone"]) assert.ok(existsSync(new URL(`../public/images/hero/${id}${s}.webp`, import.meta.url)), id);
});

const text = (n) => readFileSync(new URL(`../src/lib/${n}.ts`, import.meta.url), "utf8");
const slugs = new Set(products.map((p) => p.slug));
const { SHOWCASE } = await import("../src/lib/showcase.ts");
test("the hero is exactly the four supplied banners, in order", () => {
  const src = text("site"), part = src.slice(src.indexOf("export const SLIDES"), src.indexOf("export const BRANDS"));
  assert.deepEqual([...part.matchAll(/banner\("([\w-]+)", "([\w-]+)"/g)].map((m) => [m[1], m[2]]), [["hero-wellness", "health-and-wellness"], ["hero-beauty", "nourish-beauty-care"], ["hero-agriculture", "agriculture"], ["hero-home-care", "home-care"]]);
});
test("the product showcase has real products, real pictures and no prices", () => {
  assert.ok(SHOWCASE.length >= 8 && SHOWCASE.length <= 10);
  assert.equal(new Set(SHOWCASE.map((s) => s.slug)).size, SHOWCASE.length);
  for (const s of SHOWCASE) {
    assert.ok(slugs.has(s.slug), s.slug);
    assert.ok(existsSync(new URL(`../public/images/home/showcase/${s.pack}.webp`, import.meta.url)), s.pack);
    if (!["aloe", "rings"].includes(s.decor)) assert.ok(existsSync(new URL(`../public/images/home/showcase/d-${s.decor}.webp`, import.meta.url)), s.decor);
    assert.ok(s.spots.length >= 3 && s.spots.every((x) => x.x >= 0 && x.x <= 100 && x.y >= 0 && x.y <= 100), s.slug);
  }
  assert.doesNotMatch(JSON.stringify(SHOWCASE), /₹|\bRs\b|MRP|price|discount|tax|% off/i);
  assert.doesNotMatch(JSON.stringify(SHOWCASE), /cure|cholesterol|diabet|blood sugar|period pain|heart/i);
});
test("the product finder is gone", () => {
  for (const f of ["../src/lib/finder.ts", "../src/components/home/Finder.tsx"]) assert.ok(!existsSync(new URL(f, import.meta.url)), f);
  assert.doesNotMatch(readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8") + readFileSync(new URL("../src/app/home.css", import.meta.url), "utf8"), /finder/i);
});
test("every product and picture named on the homepage exists", () => {
  const src = text("discover");
  for (const [, s] of src.matchAll(/slug: "([^"]+)", line/g)) assert.ok(slugs.has(s), s);
  for (const [, s] of src.matchAll(/"((?:nourish|nurture|smartvalue|naturals|smart)-[a-z0-9-]+)"/g)) assert.ok(slugs.has(s) || /beauty-care/.test(s), s);
  for (const [, s] of src.matchAll(/src: "([^"]+)"/g)) assert.ok(existsSync(new URL(`../public/images/home/journey/${s}.webp`, import.meta.url)), s);
  const stories = src.slice(src.indexOf("export const STORIES"));
  const ids = [...stories.matchAll(/id: "([\w-]{11})"/g)].map((m) => m[1]);
  assert.ok(ids.length >= 19);
  for (const id of ids) assert.ok(existsSync(new URL(`../public/images/home/stories/${id}.webp`, import.meta.url)), id);
  for (let n = 1; n <= 60; n++) assert.ok(existsSync(new URL(`../public/catalogue/${String(n).padStart(2, "0")}.webp`, import.meta.url)), `page ${n}`);
});
