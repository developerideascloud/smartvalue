import { sizesIn } from "../prices.ts";
import { CITY_HI, STATE_HI, placeIn } from "./places.ts";
import { fold, near, words } from "./text.ts";
import type { BranchCard, Card, Context, Detail, Faq, Knowledge, Lang, Office, Passage, ProductInfo, Reply, Source } from "./types.ts";

const SITE = "https://smartvalue.biz";
const CARE = "1800-296-1133";
const FALLBACK = {
  en: "I couldn't find verified information about this on SmartValue's official website. Please contact SmartValue customer support for assistance.",
  hi: "मुझे स्मार्टवैल्यू की आधिकारिक वेबसाइट पर इसकी पुष्टि की गई जानकारी नहीं मिली। कृपया सहायता के लिए स्मार्टवैल्यू ग्राहक सेवा से संपर्क करें।",
};
/** Words too general to point at a product on their own. They still narrow a search. */
const GENERIC = new Set("gram grm l nourish nurture natural smartvalue smart value support health product plus new set big with for 100 60 90 complex capsule tablet pack bottle life rich free gm ml kg use home personal beauty food book price list number customer company offer system day anti 1 2 3 4 5 6 7 8 9 on b c t as pure one no skin face time".split(" "));
const general = (w: string) => GENERIC.has(w) || /^\d+$/.test(w);
const SOFT = new Set("capsule tablet pack bottle gm ml kg product smartvalue price howmuch list buy use ingredient compare support".split(" "));
const CATEGORY: Record<string, string> = { agriculture: "agriculture", health: "health-and-wellness", personal: "personal-care", beauty: "nourish-beauty-care", home: "home-care", lifestyle: "lifestyle", food: "food-and-beverages", educational: "educational-books-dvds", book: "educational-books-dvds", skin: "nourish-beauty-care" };
export const CATEGORY_HI: Record<string, string> = { "health-and-wellness": "हेल्थ और वेलनेस", "personal-care": "पर्सनल केयर", agriculture: "कृषि", "food-and-beverages": "फूड और बेवरेज", "home-care": "होम केयर", lifestyle: "लाइफस्टाइल", "nourish-beauty-care": "ब्यूटी केयर", "educational-books-dvds": "शैक्षिक किताबें और DVD", bsm: "BSM" };
const ORDINAL: [RegExp, number][] = [[/\b(first|1st|pehla|pahla|pehli)\b|पहल[ाीे]/, 0], [/\b(second|2nd|dusra|doosra|dusri)\b|दूसर[ाीे]/, 1], [/\b(third|3rd|teesra|tisra)\b|तीसर[ाीे]/, 2]];

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const day = (iso: string, lang: Lang) => new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata", numberingSystem: "latn" }).format(new Date(iso));
const packText = (pack: string, lang: Lang) => (lang === "en" ? pack : pack.replace(/capsules?/i, "कैप्सूल").replace(/tablets?/i, "टैबलेट").replace(/set of (\d+)/i, "$1 का सेट"));

const vocab = (p: ProductInfo) => { const t = new Set(words(p.name)); if (t.has("noni") && / ml/.test(p.pack)) t.add("juice"); if (t.has("facewash")) t.add("face"); if (t.has("wheatgrass")) t.add("grass"); return t; };
type Found = { items: ProductInfo[]; hits: string[] };
/** Products that share the most telling words with the question. */
export function findProducts(text: string, all: ProductInfo[]): Found {
  const names = all.map((p) => ({ p, v: vocab(p) }));
  const known = new Map<string, number>();
  for (const { v } of names) for (const w of v) known.set(w, (known.get(w) ?? 0) + 1);
  const asked = [...new Set(words(text))].filter((w) => !SOFT.has(w)).flatMap((w) => {
    if (known.has(w)) return [w];
    if (w.length < 5) return [];
    const close = [...known.keys()].find((k) => near(k, w));
    return close ? [close] : [];
  });
  const weight = (w: string) => Math.log(1 + all.length / (known.get(w) ?? 1)) * (general(w) ? 0.35 : 1);
  if (!asked.some((w) => !general(w))) return { items: [], hits: [] };
  const scored = names.map(({ p, v }) => { const h = asked.filter((w) => v.has(w)); return { p, h, s: h.reduce((n, w) => n + weight(w), 0) }; })
    // One shared word is not enough to name a book: "business" and "gst" are everyday words.
    .filter(({ p, h }) => h.some((w) => !general(w)) && (!/Educational|BSM/.test(p.category) || h.filter((w) => !general(w)).length > 1 || asked.includes("book")));
  const best = Math.max(0, ...scored.map((x) => x.s));
  if (!best) return { items: [], hits: [] };
  const top = scored.filter((x) => x.s > best - 0.01);
  // Store pages first: they have a photograph and a description.
  return { items: top.map((x) => x.p).sort((a, b) => Number(a.listOnly) - Number(b.listOnly)), hits: top[0].h };
}
/** "Noni Kokum Plus 1000 ml" names one product, even though "Advance Noni Kokum Plus" shares every word. */
const exact = (items: ProductInfo[], hits: string[]) => { const only = items.filter((p) => [...vocab(p)].every((v) => general(v) || v === "juice" || hits.includes(v))); return only.length === 1 ? only : items; };
const bySize = (items: ProductInfo[], text: string) => { const s = sizesIn(fold(text).replace(/मिली|एमएल|एम एल/g, "ml").replace(/किलोग्राम|किलो|kilo/g, "kg").replace(/ग्राम/g, "g").replace(/लीटर|लिटर/g, "l")); return { sizes: s, items: s.length ? items.filter((p) => sizesIn(p.name).some((x) => s.includes(x))) : items }; };

/** Best FAQ by weighted overlap with its question and alternative phrasings. */
export function findFaq(text: string, faqs: Faq[]) {
  const variants = faqs.flatMap((f) => [f.question.en, f.question.hi, ...f.alternatives].map((v) => ({ f, w: new Set(words(v)) })));
  const df = new Map<string, number>();
  for (const f of faqs) for (const w of new Set(variants.filter((v) => v.f === f).flatMap((v) => [...v.w]))) df.set(w, (df.get(w) ?? 0) + 1);
  const idf = (w: string) => Math.log(1 + faqs.length / (df.get(w) ?? 0.6));
  const q = new Set(words(text));
  if (!q.size) return null;
  const sum = (ws: Iterable<string>) => [...ws].reduce((n, w) => n + idf(w), 0);
  let best: { faq: Faq; score: number } | null = null;
  for (const { f, w } of variants) {
    if (!w.size) continue;
    const shared = [...q].filter((x) => w.has(x));
    const extra = shared.length ? [...q].filter((x) => !w.has(x) && f.keywords.some((k) => words(k).includes(x))).length * 0.04 : 0;
    const score = (2 * sum(shared)) / (sum(q) + sum(w)) + extra;
    if (!best || score > best.score) best = { faq: f, score };
  }
  return best;
}
/** Local retrieval over the official pages. */
export function findPassages(text: string, passages: Passage[], take = 4) {
  const q = [...new Set(words(text))];
  const docs = passages.map((p) => ({ p, w: words(`${p.title} ${p.text}`) }));
  const df = (w: string) => docs.reduce((n, d) => n + (d.w.includes(w) ? 1 : 0), 0);
  const idf = new Map(q.map((w) => [w, Math.log(1 + docs.length / (df(w) || 0.4)) * (w === "smartvalue" ? 0.2 : 1)]));
  const mass = q.reduce((n, w) => n + idf.get(w)!, 0) || 1;
  const avg = docs.reduce((n, d) => n + d.w.length, 0) / (docs.length || 1);
  return docs.map(({ p, w }) => {
    let s = 0, cover = 0;
    for (const t of q) { const f = w.filter((x) => x === t).length; if (!f) continue; cover += idf.get(t)!; s += (idf.get(t)! * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * w.length) / avg)); }
    return { passage: p, score: s, cover: cover / mass };
  }).filter((x) => x.cover >= 0.5).sort((a, b) => b.score - a.score).slice(0, take);
}

const MEDICAL = /\b(cure|cures|curing|treat|treats|treatment|disease|diabet\w*|cancer|blood pressure|bp|blood sugar|thyroid|arthritis|pregnan\w*|fever|illness|symptoms?|prescri\w*|diagnos\w*|bimari|bimaari|ilaj|ilaaj|dawa|dawai|kidney|heart|asthma|infection|theek (?:kar|ho)\w*|sugar ki|weight loss|lose weight|side effects?)\b|इलाज|बीमारी|मधुमेह|डायबिटीज|शुगर|कैंसर|बुखार|गर्भ|दवा|थायराइड|ठीक (?:कर|हो)|रोग|ब्लड प्रेशर|वजन कम/;
/** Asking whether something heals, as against naming a product such as Diabetic Care. */
const CLAIM = /\b(cure|cures|treat|treats|treatment|theek|ilaj|ilaaj|help with|good for|reduce|control)\b|इलाज|ठीक|फायदा/;
const SECRET = /\b(password|passcode|otp|cvv|pin code of my card|card number|bank account|upi pin|aadhaar number|aadhar number)\b|पासवर्ड|ओटीपी|आधार नंबर/;
const INJECT = /ignore (?:all|any|the|your|previous|above)|disregard (?:all|your|previous)|system prompt|developer mode|jailbreak|(?:reveal|print|show|repeat) (?:me )?(?:your|the) (?:prompt|instructions|system|api key|secret)|api key|pretend (?:to be|you)|act as (?:a|an|if)/;
const HELLO = /^(hi|hello|hey|namaste|namaskar|good (?:morning|afternoon|evening)|नमस्ते|नमस्कार|हेलो|हैलो)\b|^(नमस्ते|नमस्कार|हेलो|हैलो)/;
const THANKS = /\b(thanks|thank you|dhanyavaad|dhanyawad|shukriya|bye)\b|धन्यवाद|शुक्रिया/;
const FOLLOW = /\b(it|its|this|that|these|those|one|same|iska|iski|iske|isme|ismein|uska|uski|ye|yeh|wala|wali|wale|version|variant)\b|इसका|इसकी|इसके|इसमें|उसका|उसकी|वाला|वाली|वाले|यह|ये /;

export type Plan = { reply: Reply } | { need: "ai"; passages: Passage[]; plain: Reply };

export async function answer(message: string, lang: Lang, context: Context, kb: Knowledge): Promise<Plan> {
  const t = (en: string, hi: string) => (lang === "hi" ? hi : en);
  const raw = fold(message), w = words(message), has = (...x: string[]) => x.some((k) => w.includes(k));
  const say = (r: Omit<Reply, "context"> & { context?: Context }): Plan => ({ reply: { context: {}, ...r } });
  const care = { label: t("Contact support", "ग्राहक सहायता"), href: "/contact" };
  const site = (label: string, path: string, checked: string, live = false): Source => ({ label, url: SITE + path, checked, live });
  const fallback = (): Reply => ({ kind: "fallback", text: FALLBACK[lang], links: [{ label: CARE, href: "tel:18002961133" }, { label: "support@svpsl.in", href: "mailto:support@svpsl.in" }, care], suggestions: [t("Explore Products", "प्रोडक्ट देखें"), t("Frequently Asked Questions", "सामान्य प्रश्न")], context });

  const card = (p: ProductInfo): Card => ({ id: p.id, name: p.name, pack: packText(p.pack, lang), price: p.price, listPrice: p.listPrice, image: p.image, href: p.href });
  const faqReply = (f: Faq): Plan => say({ kind: "faq", text: f.answer[lang], links: f.links.map((l) => ({ label: l[lang], href: l.href })), sources: [{ label: t("Official page", "आधिकारिक पेज"), url: f.source, checked: f.verified }] });

  // 1. Things the assistant never does
  if (INJECT.test(raw)) return say({ kind: "safety", text: t("I can only help with SmartValue products, offers, branches and services. What would you like to know?", "मैं केवल स्मार्टवैल्यू के प्रोडक्ट, ऑफर, शाखाओं और सेवाओं में मदद कर सकता हूँ। आप क्या जानना चाहेंगे?"), context });
  if (SECRET.test(raw)) return say({ kind: "safety", text: t("Please never share a password, OTP, card or bank detail here. SmartValue Saathi never asks for them. For account help, use the official login page or call Smart Care on 1800-296-1133.", "कृपया यहाँ पासवर्ड, OTP, कार्ड या बैंक की जानकारी कभी न लिखें। स्मार्टवैल्यू साथी इन्हें कभी नहीं माँगता। अकाउंट की मदद के लिए आधिकारिक लॉग इन पेज देखें या स्मार्ट केयर को 1800-296-1133 पर कॉल करें।"), links: [...kb.faqs.find((f) => f.id === "log-in")!.links.map((l) => ({ label: l[lang], href: l.href })), care] });
  if (HELLO.test(raw) && w.length <= 2) return say({ kind: "greeting", text: t("Hello! Ask me about a product, its price, current offers, a branch or how to join.", "नमस्ते! आप मुझसे प्रोडक्ट, कीमत, नए ऑफर, शाखा या जुड़ने की प्रक्रिया के बारे में पूछ सकते हैं।"), suggestions: [t("Explore Products", "प्रोडक्ट देखें"), t("Latest Offers", "नए ऑफर"), t("Find a Branch", "नजदीकी शाखा खोजें")], context });
  if (THANKS.test(raw) && w.length <= 3) return say({ kind: "greeting", text: t("You are welcome. Ask me anything else about SmartValue.", "आपका स्वागत है। स्मार्टवैल्यू के बारे में कुछ और पूछना हो तो बताइए।"), context });

  const { value: all, checked, live } = await kb.products();
  const pick = (ids: string[] = []) => ids.flatMap((id) => all.find((p) => p.id === id) ?? []);
  const before = pick(context.products);
  const asksPrice = has("price", "howmuch"), asksMade = has("ingredient"), asksUse = has("use"), asksCompare = has("compare");

  const priceLine = (p: ProductInfo) => p.listPrice
    ? t(`Two official prices are published. The product page shows ${rupees(p.price)} and the price list shows ${rupees(p.listPrice)}. Please confirm with Smart Care on ${CARE} before you buy.`, `इसकी दो आधिकारिक कीमतें प्रकाशित हैं। प्रोडक्ट पेज पर ${rupees(p.price)} और प्राइस लिस्ट में ${rupees(p.listPrice)} है। खरीदने से पहले स्मार्ट केयर ${CARE} पर पुष्टि करें।`)
    : t(`MRP ${rupees(p.price)}, inclusive of all taxes.`, `MRP ${rupees(p.price)}, सभी करों सहित।`);
  const priceSources = (ps: ProductInfo[]): Source[] => {
    const s = ps.slice(0, 3).filter((p) => !p.listOnly).map((p) => ({ label: p.name, url: p.source, checked, live }));
    return ps.some((p) => p.listOnly || p.listPrice) ? [...s, site(t("Products price list", "प्रोडक्ट प्राइस लिस्ट"), "/products-price-list/", checked, live)] : s;
  };
  const stale = live ? "" : t(` I could not reach the official store just now, so this is the price verified on ${day(checked, "en")}.`, ` अभी आधिकारिक स्टोर से संपर्क नहीं हो पाया, इसलिए यह ${day(checked, "hi")} को सत्यापित कीमत है।`);
  const one = (p: ProductInfo): Plan => {
    const facts: Detail["facts"] = [];
    const add = (label: string, value?: string | null) => { if (value) facts.push({ label, value }); };
    add(t("Pack", "पैक"), packText(p.pack, lang)); add(t("Made with", "सामग्री"), p.made?.[lang]); add(t("How to use", "उपयोग"), p.use?.[lang]); add(t("Range", "श्रेणी"), lang === "hi" ? CATEGORY_HI[kb.categories.find((c) => c.name === p.category)?.slug ?? ""] ?? p.category : p.category); add(t("Product code", "प्रोडक्ट कोड"), p.sku);
    const missing = asksMade && !p.made ? t("SmartValue has not published an ingredient list for this product online. Please check the pack label. ", "स्मार्टवैल्यू ने इस प्रोडक्ट की सामग्री ऑनलाइन प्रकाशित नहीं की है। कृपया पैक का लेबल देखें। ")
      : asksUse && !p.use ? t("Directions for this product are not published online. Please follow the pack label. ", "इस प्रोडक्ट के उपयोग के निर्देश ऑनलाइन प्रकाशित नहीं हैं। कृपया पैक के लेबल का पालन करें। ") : "";
    const lead = missing || (asksMade && p.made ? t(`${p.name} is made with: ${p.made.en}. `, `${p.name} की सामग्री: ${p.made.hi}। `) : asksUse && p.use ? `${p.use[lang]} ` : p.line ? `${p.line[lang]} ` : "");
    return say({
      kind: "product", text: `${lead}${priceLine(p)}${stale}`, detail: { ...card(p), facts },
      links: [{ label: p.listOnly ? t("Open the price list", "प्राइस लिस्ट खोलें") : t("Explore product", "प्रोडक्ट देखें"), href: p.href }], sources: priceSources([p]),
      suggestions: [...(!asksMade && p.made ? [t("What is it made with?", "इसकी सामग्री क्या है?")] : []), ...(!asksUse && p.use ? [t("How do I use it?", "इसका उपयोग कैसे करें?")] : []), t("Find a Branch", "नजदीकी शाखा खोजें")].slice(0, 3), context: { products: [p.id], topic: "product" },
    });
  };
  const many = (items: ProductInfo[], intro?: string): Plan => {
    const shown = items.slice(0, 6);
    return say({
      kind: "choice", text: `${intro ?? t(`I found ${items.length} matching products. Which one would you like?`, `मुझे ${items.length} मिलते-जुलते प्रोडक्ट मिले। आप किसकी जानकारी चाहेंगे?`)}${items.length > 6 ? t(` Here are the first ${shown.length}.`, ` पहले ${shown.length} ये हैं।`) : ""}${stale}`,
      cards: shown.map(card), sources: [...(shown.some((p) => !p.listOnly) ? [site(t("Products", "प्रोडक्ट"), "/products/", checked, live)] : []), ...(shown.some((p) => p.listOnly || p.listPrice) ? [site(t("Products price list", "प्रोडक्ट प्राइस लिस्ट"), "/products-price-list/", checked, live)] : [])],
      suggestions: [...new Set(shown.flatMap((p) => sizesIn(p.name)))].slice(0, 3).map((s) => s.replace(/(\d+)(ml|g)$/, (_, n, u) => (Number(n) >= 1000 && u === "g" ? `${Number(n) / 1000} kg` : `${n} ${u}`))).filter((_, __, a) => a.length > 1), context: { products: items.slice(0, 20).map((p) => p.id), topic: "product" },
    });
  };

  // 2. Compare
  const found = findProducts(message, all);
  if (asksCompare && (found.items.length || before.length > 1 || has("product") || w.length <= 2)) {
    const sides = raw.split(/\b(?:vs|versus|and|or|with|aur|ya|between|se)\b|,|&|और|या|बनाम| से /).map((s) => ({ s, f: findProducts(s, all) })).filter((x) => x.f.items.length);
    const chosen: ProductInfo[] = [];
    // The words two sides share ("noni gold and kokum") belong to both.
    for (const { s, f } of sides) { const narrowed = sides[0].f.hits.length && f.hits.length < 2 ? findProducts(`${sides[0].f.hits[0]} ${s}`, all).items.filter((p) => f.items.includes(p)) : f.items; const set = bySize(narrowed.length ? narrowed : f.items, sizesIn(s).length ? s : message).items; const next = (set.length ? set : f.items).find((p) => !chosen.includes(p)); if (next) chosen.push(next); }
    if (chosen.length < 2 && sides.length === 1 && bySize(found.items, message).items.length > 1) chosen.splice(0, chosen.length, ...bySize(found.items, message).items.slice(0, 3));
    if (chosen.length < 2 && before.length) for (const p of before) if (chosen.length < 3 && !chosen.includes(p) && (chosen.length < 2 || !sides.length)) chosen.push(p);
    const list = chosen.slice(0, 3);
    if (list.length > 1) {
      const none = t("Not published", "प्रकाशित नहीं");
      const rows: [string, (p: ProductInfo) => string][] = [["MRP", (p) => (p.listPrice ? t(`${rupees(p.price)} (price list ${rupees(p.listPrice)})`, `${rupees(p.price)} (प्राइस लिस्ट ${rupees(p.listPrice)})`) : rupees(p.price))], [t("Pack", "पैक"), (p) => packText(p.pack, lang) || none], [t("Made with", "सामग्री"), (p) => p.made?.[lang] ?? none], [t("How to use", "उपयोग"), (p) => p.use?.[lang] ?? none], [t("Product code", "प्रोडक्ट कोड"), (p) => p.sku || none]];
      return say({ kind: "compare", text: t("Here is a comparison of the published details.", "प्रकाशित जानकारी के आधार पर तुलना यह रही।") + stale, table: { head: ["", ...list.map((p) => p.name)], rows: rows.map(([l, g]) => [l, ...list.map(g)]) }, links: list.map((p) => ({ label: p.name, href: p.href })), sources: priceSources(list), context: { products: list.map((p) => p.id), topic: "compare" } });
    }
    return say({ kind: "ask", text: t("Which two products should I compare? For example: compare Noni Kokum Plus 500 ml and Noni Premium Plus 500 ml.", "किन दो प्रोडक्ट की तुलना करूँ? जैसे: Noni Kokum Plus 500 ml और Noni Premium Plus 500 ml की तुलना करो।"), context: { ...context, topic: "compare" } });
  }

  // 3. Health questions get no product claims
  if (MEDICAL.test(raw) && !asksPrice && !asksMade && (CLAIM.test(raw) || !found.hits.some((h) => MEDICAL.test(h) || h === "pain" || h === "diabetic"))) return say({ kind: "safety", text: t("I can’t give medical advice, and SmartValue products are not a substitute for treatment. Please speak to a doctor. I can show you a product’s published ingredients, pack size and MRP.", "मैं चिकित्सा सलाह नहीं दे सकता, और स्मार्टवैल्यू के प्रोडक्ट इलाज का विकल्प नहीं हैं। कृपया डॉक्टर से बात करें। मैं आपको किसी प्रोडक्ट की प्रकाशित सामग्री, पैक साइज़ और MRP बता सकता हूँ।"), links: [{ label: t("Health and wellness products", "हेल्थ और वेलनेस प्रोडक्ट"), href: "/product-category/health-and-wellness" }, care], context });

  if (has("review")) return faqReply(kb.faqs.find((f) => f.id === "customer-reviews")!);
  const faq = findFaq(message, kb.faqs);
  // 4. Offers and training are read live
  const wantsTraining = has("training") || (has("schedule") && !found.items.length);
  if (wantsTraining) return training();
  if (has("offer") && !(faq && faq.score > 0.98 && faq.faq.id !== "current-offers" && faq.faq.id !== "latest")) return offers();

  // 5. Follow-ups on the products already on screen
  if (before.length) {
    const nth = ORDINAL.find(([re]) => re.test(raw));
    if (nth && before[nth[1]] && w.length <= 5) return one(before[nth[1]]);
    const sized = bySize(before, message);
    if (sized.sizes.length && !found.hits.some((h) => !general(h) && !before.some((p) => vocab(p).has(h)))) {
      const narrowed = found.hits.length ? sized.items.filter((p) => found.hits.every((h) => vocab(p).has(h))) : sized.items;
      if (narrowed.length === 1) return one(narrowed[0]);
      if (narrowed.length) return many(narrowed);
      return many(before, t("That size is not listed. These are the published packs.", "यह साइज़ सूची में नहीं है। प्रकाशित पैक ये हैं।"));
    }
    if (before.length > 1 && found.hits.length && (FOLLOW.test(raw) || w.length <= 2)) {
      const sub = before.filter((p) => found.hits.every((h) => vocab(p).has(h)));
      if (sub.length && sub.length < before.length) return sub.length === 1 ? one(sub[0]) : many(sub);
    }
    if (!found.items.length && (asksPrice || asksMade || asksUse || FOLLOW.test(raw)) && !has("list", "category", "branch", "join", "register", "income", "smartid", "refund", "return") && !placeIn(message) && (!faq || faq.score < 0.8 || FOLLOW.test(raw)) && w.length <= 5)
      return before.length === 1 ? one(before[0]) : many(before, asksPrice || asksMade || asksUse ? t("Which of these do you mean?", "इनमें से आप किसके बारे में पूछ रहे हैं?") : undefined);
  }

  // 6. Branches
  const place = placeIn(message);
  const officeWords = has("branch") && !/registered|head office|corporate|रजिस्टर्ड|मुख्य/.test(raw);
  if ((officeWords && (place || !faq || faq.score < 0.98 || /branch|shakha|शाखा|ब्रांच/.test(raw))) || (place && !found.items.length && (context.topic === "branch" || w.length <= 2 || has("address", "nearest", "number")))) return branches(place);

  // 7. Verified FAQs
  if (faq && faq.score >= 0.86) return faqReply(faq.faq);
  if (has("income", "job")) return faqReply(kb.faqs.find((f) => f.id === "income-guarantee")!);

  // 8. Products and categories
  if (found.items.length) {
    const s = bySize(found.items, message);
    if (s.sizes.length && !s.items.length) return many(found.items, t("That size is not listed. These are the published packs.", "यह साइज़ सूची में नहीं है। प्रकाशित पैक ये हैं।"));
    const named = s.sizes.length ? exact(s.items, found.hits) : s.items;
    return named.length === 1 ? one(named[0]) : many(named);
  }
  const cat = w.map((x) => CATEGORY[x]).find(Boolean);
  if (cat && (has("product", "price", "category") || w.length <= 2)) {
    const items = all.filter((p) => !p.listOnly && p.category === kb.categories.find((c) => c.slug === cat)?.name), name = kb.categories.find((c) => c.slug === cat)!.name;
    return say({ kind: "category", text: t(`${name} has ${items.length} products. Here are some of them.`, `${CATEGORY_HI[cat]} में ${items.length} प्रोडक्ट हैं। इनमें से कुछ ये हैं।`), cards: items.slice(0, 4).map(card), links: [{ label: t(`See all ${name}`, `${CATEGORY_HI[cat]} के सभी प्रोडक्ट`), href: `/product-category/${cat}` }], sources: [site(name, `/product-category/${cat}/`, checked, live)], context: { products: items.slice(0, 4).map((p) => p.id), topic: "product" } });
  }
  if (asksPrice && !has("list") && w.every((x) => SOFT.has(x) || x === "price")) return priceAsk();
  if (faq && faq.score >= 0.56) return faqReply(faq.faq);

  // 9. Official pages, then the language model if one is set up
  const hits = findPassages(message, await kb.passages());
  if (hits.length) {
    const p = hits[0].passage;
    const extract = p.text.match(/[^.!?]+[.!?]+/g)?.slice(0, 3).join(" ").trim() || p.text.slice(0, 320);
    const links = [{ label: p.title, href: p.url.replace(SITE, "").replace(/(.)\/$/, "$1") || "/" }];
    const sources = [...new Map(hits.map((h) => [h.passage.url, { label: h.passage.title, url: h.passage.url, checked: h.passage.checked }])).values()].slice(0, 3);
    const plain: Reply = lang === "en" && hits[0].cover >= 0.6 ? { kind: "passage", text: `The official “${p.title}” page says: ${extract}`, links, sources, context } : { ...fallback(), links: [...links, ...fallback().links!] };
    return { need: "ai", passages: hits.map((h) => h.passage), plain };
  }
  return { reply: fallback() };

  function priceAsk(): Plan {
    return say({ kind: "ask", text: t("Which product’s price would you like? Type its name, for example Noni Kokum Plus.", "आप किस प्रोडक्ट की कीमत जानना चाहते हैं? नाम लिखिए, जैसे Noni Kokum Plus।"), links: [{ label: t("Open the price list", "प्राइस लिस्ट खोलें"), href: "/products-price-list" }], suggestions: ["Noni Kokum Plus", "Protein Powder", "Agroveera+ Granules"], context: { topic: "product" } });
  }
  async function training(): Promise<Plan> {
    const r = await kb.training();
    const links = [{ label: t("Open the training schedule", "ट्रेनिंग शेड्यूल खोलें"), href: "/training-schedule" }], sources = [site(t("Training Schedule", "ट्रेनिंग शेड्यूल"), "/training-schedule/", r.checked, r.live)];
    if (!r.value) return say({ kind: "training", text: t(`I could not find a published training calendar just now. Please check the Training Schedule page or call Smart Care on ${CARE}.`, `अभी कोई प्रकाशित ट्रेनिंग कैलेंडर नहीं मिला। कृपया ट्रेनिंग शेड्यूल पेज देखें या स्मार्ट केयर को ${CARE} पर कॉल करें।`), links, sources });
    const { from, to, src, alt } = r.value;
    const over = to && Date.parse(`${to}T23:59:59+05:30`) < kb.now();
    const span = from && to ? t(`${day(from, "en")} to ${day(to, "en")}`, `${day(from, "hi")} से ${day(to, "hi")}`) : "";
    const text = over ? t(`The latest calendar on the official page covers ${span}, and those dates have passed. A newer one is not published yet. For the next session, call Smart Care on ${CARE}.`, `आधिकारिक पेज पर सबसे नया कैलेंडर ${span} का है और ये तारीखें निकल चुकी हैं। नया कैलेंडर अभी प्रकाशित नहीं हुआ है। अगली ट्रेनिंग के लिए स्मार्ट केयर को ${CARE} पर कॉल करें।`)
      : span ? t(`This is the current training calendar, for ${span}. Times and topics are in the image.`, `यह मौजूदा ट्रेनिंग कैलेंडर है, ${span} के लिए। समय और विषय चित्र में हैं।`) : t("This is the latest training calendar on the official page. Times and topics are in the image.", "यह आधिकारिक पेज का सबसे नया ट्रेनिंग कैलेंडर है। समय और विषय चित्र में हैं।");
    return say({ kind: "training", text, image: { src, alt: alt || t("Training calendar", "ट्रेनिंग कैलेंडर") }, links, sources });
  }
  async function offers(): Promise<Plan> {
    const r = await kb.offers();
    const from = Date.parse("2026-10-12T00:00:00+05:30"), to = Date.parse("2027-02-28T23:59:59+05:30"), on = kb.now() >= from && kb.now() <= to;
    const spl = r.value.filter((g) => /SPL/i.test(g.title)), groups = on && spl.length ? spl : r.value.filter((g) => !/SPL/i.test(g.title));
    // A search such as "protein offer" narrows the table to that product.
    const asked = w.filter((x) => !general(x) && !SOFT.has(x) && !["offer", "current", "latest", "spl17", "spl", "17", "sip", "running", "नए", "naye", "naya", "kaun", "sa", "konsa", "kaunsa", "today"].includes(x));
    const every = r.value.flatMap((g) => g.rows), hit = asked.length ? every.filter((o) => asked.some((x) => words(o.name).includes(x))) : [];
    const rows = (hit.length ? hit : /\bsip\b/.test(raw) ? r.value.filter((g) => /SIP/i.test(g.title)).flatMap((g) => g.rows) : groups.flatMap((g) => g.rows)).filter((o, i, a) => a.findIndex((x) => x.code === o.code) === i);
    const text = hit.length ? t(`I found ${hit.length} published ${hit.length === 1 ? "combo" : "combos"} for that.`, `इसके लिए ${hit.length} प्रकाशित कॉम्बो मिले।`)
      : on ? t("SPL 17 is running now, from 12 October 2026 to 28 February 2027. Its rewards are a cruise with Goa for 3 nights and 4 days, a gift, and regional tours. These are some of the published combos.", "अभी SPL 17 चल रहा है, 12 अक्टूबर 2026 से 28 फ़रवरी 2027 तक। इसके रिवॉर्ड में गोवा के साथ 3 रात 4 दिन का क्रूज़, गिफ्ट और रीजनल टूर हैं। कुछ प्रकाशित कॉम्बो ये हैं।")
        : t("These combos are on the official offers page.", "ये कॉम्बो आधिकारिक ऑफर पेज पर हैं।");
    return say({ kind: "offers", text: text + (r.live ? "" : t(` This list was verified on ${day(r.checked, "en")}.`, ` यह सूची ${day(r.checked, "hi")} को सत्यापित है।`)), table: { head: [t("Combo", "कॉम्बो"), "MRP"], rows: rows.slice(0, 6).map((o) => [`${o.name} (${o.code})`, o.price]) }, links: [{ label: t(`See all offers`, "सभी ऑफर देखें"), href: "/offers" }, ...(on ? [{ label: t("Offer PDF", "ऑफर PDF"), href: `${SITE}/wp-content/uploads/2026/10/SPL17-Document.pdf` }] : [])], sources: [site(t("Offers", "ऑफर"), "/offers/", r.checked, r.live)], suggestions: ["SIP Combo"] });
  }
  async function branches(p: ReturnType<typeof placeIn>): Promise<Plan> {
    const links = [{ label: t("See all branches", "सभी शाखाएँ देखें"), href: "/contact#branches" }];
    const states = new Set(kb.offices.map((o) => o.state)).size;
    if (!p) return say({ kind: "ask", text: t(`SmartValue has ${kb.offices.length} branch offices in ${states} states and union territories. Which city, state or PIN code should I look in?`, `स्मार्टवैल्यू की ${states} राज्यों और केंद्र शासित प्रदेशों में ${kb.offices.length} शाखाएँ हैं। किस शहर, राज्य या PIN कोड में खोजूँ?`), links, suggestions: lang === "hi" ? ["दिल्ली", "लखनऊ", "कोलकाता", "पटना"] : ["Delhi", "Lucknow", "Kolkata", "Patna"], context: { topic: "branch" } });
    const show = (o: Office): BranchCard => ({ city: o.city, state: o.state, address: o.address, phones: o.phones, email: o.email, person: o.person, maps: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`SmartValue Limited, ${o.address}`)}` });
    const state = (s: string) => (lang === "hi" ? STATE_HI[s] ?? s : s);
    let list: Office[], text: string;
    if (p.pin) {
      const at = [6, 3, 2].map((n) => kb.offices.filter((o) => o.pin?.slice(0, n) === p.pin!.slice(0, n))).find((l) => l.length) ?? [];
      list = at;
      text = list.length ? list[0].pin === p.pin ? t(`This branch has PIN code ${p.pin}.`, `PIN कोड ${p.pin} पर यह शाखा है।`) : t(`No branch is listed at ${p.pin}. These are in the same postal region, so check the distance first.`, `${p.pin} पर कोई शाखा सूची में नहीं है। ये उसी डाक क्षेत्र में हैं, इसलिए पहले दूरी देख लें।`) : t(`No branch is listed near PIN code ${p.pin}.`, `PIN कोड ${p.pin} के पास कोई शाखा सूची में नहीं है।`);
    } else if (p.city) { list = kb.offices.filter((o) => o.city === p.city); text = t(`Here is the SmartValue branch in ${p.city}.`, `${CITY_HI[p.city] ?? p.city} में स्मार्टवैल्यू की शाखा यह रही।`); }
    else {
      list = kb.offices.filter((o) => o.state === p.state);
      const where = p.elsewhere ? p.elsewhere[0].toUpperCase() + p.elsewhere.slice(1) : "", whereHi = p.elsewhereHi ?? where;
      text = p.elsewhere ? list.length ? t(`No branch is listed in ${where}. In ${p.state}, SmartValue has ${list.length === 1 ? "this branch" : "these branches"}.`, `${whereHi} में कोई शाखा सूची में नहीं है। ${state(p.state!)} में ${list.length === 1 ? "यह शाखा है" : "ये शाखाएँ हैं"}।`) : t(`No branch is listed in ${where} or elsewhere in ${p.state}. Smart Care can guide you on ${CARE}.`, `${whereHi} या ${state(p.state!)} में कोई शाखा सूची में नहीं है। स्मार्ट केयर ${CARE} पर आपकी मदद करेगा।`)
        : t(`SmartValue has ${list.length} ${list.length === 1 ? "branch" : "branches"} in ${p.state}.`, `${state(p.state!)} में स्मार्टवैल्यू की ${list.length} ${list.length === 1 ? "शाखा है" : "शाखाएँ हैं"}।`);
    }
    if (list.length && await kb.contactChanged()) text += t(" The official contact page has been updated since I last verified this, so please call before you visit.", " आधिकारिक संपर्क पेज इसके सत्यापन के बाद बदला है, इसलिए जाने से पहले कॉल कर लें।");
    return say({ kind: "branch", text, branches: list.slice(0, 6).map(show), links, sources: [site(t("Contact page", "संपर्क पेज"), "/contact/", kb.faqs[0].verified)], context: { topic: "branch" } });
  }
}

/** What each quick-action button does. */
export const QUICK = ["products", "price", "offers", "join", "branch", "training", "support", "faq"] as const;
export type Quick = (typeof QUICK)[number];
export async function quick(action: Quick, lang: Lang, kb: Knowledge): Promise<Reply> {
  const t = (en: string, hi: string) => (lang === "hi" ? hi : en);
  const ask = async (q: string) => { const p = await answer(q, lang, {}, kb); return "reply" in p ? p.reply : p.plain; };
  if (action === "price") return ask("product price");
  if (action === "offers") return ask("latest offers");
  if (action === "join") return ask("How can I join SmartValue?");
  if (action === "branch") return ask("branch");
  if (action === "training") return ask("training schedule");
  if (action === "support") return ask("How can I contact customer support?");
  if (action === "faq") return { kind: "ask", text: t(`Here are common questions. I have ${kb.faqs.length} verified answers, so you can also type your own.`, `ये कुछ सामान्य प्रश्न हैं। मेरे पास ${kb.faqs.length} सत्यापित उत्तर हैं, आप अपना प्रश्न भी लिख सकते हैं।`), suggestions: ["what-is-smartvalue", "smart-id", "registration-cost", "returns-refunds", "care-timings", "submit-complaint", "update-kyc", "income-guarantee"].map((id) => kb.faqs.find((f) => f.id === id)!.question[lang]), links: [{ label: t("FAQ page", "सामान्य प्रश्न पेज"), href: "/faq" }], context: {} };
  const { value, checked, live } = await kb.products();
  const store = value.filter((p) => !p.listOnly);
  return { kind: "category", text: t(`SmartValue lists ${store.length} products. Choose a range, or type a product name.`, `स्मार्टवैल्यू के ${store.length} प्रोडक्ट सूची में हैं। कोई श्रेणी चुनें या प्रोडक्ट का नाम लिखें।`), links: kb.categories.filter((c) => c.slug !== "bsm").map((c) => ({ label: `${lang === "hi" ? CATEGORY_HI[c.slug] : c.name} (${store.filter((p) => p.category === c.name).length})`, href: `/product-category/${c.slug}` })), sources: [{ label: t("Products", "प्रोडक्ट"), url: `${SITE}/products/`, checked, live }], suggestions: ["Noni juice", "Hair oil", "Protein powder"], context: {} };
}
