import "server-only";
import { pages } from "./content";
import { plain } from "./format";

export type Office = { city: string; state: string; address: string; pin: string | null; person: string | null; phones: { label: string; href: string }[]; email: string | null };
const STATE: Record<string, string> = {
  Karimganj: "Assam", Guwahati: "Assam", Patna: "Bihar", Katihar: "Bihar", Raipur: "Chhattisgarh", Delhi: "Delhi", Ahmedabad: "Gujarat", Ranchi: "Jharkhand", Hubli: "Karnataka",
  Indore: "Madhya Pradesh", Jabalpur: "Madhya Pradesh", Bhopal: "Madhya Pradesh", Tura: "Meghalaya", Dimapur: "Nagaland", Nagpur: "Maharashtra", Bhubaneswar: "Odisha", Sambalpur: "Odisha",
  Jaipur: "Rajasthan", Agartala: "Tripura", Varanasi: "Uttar Pradesh", Lucknow: "Uttar Pradesh", Meerut: "Uttar Pradesh", Prayagraj: "Uttar Pradesh",
  Berhampore: "West Bengal", Burdwan: "West Bengal", Kolkata: "West Bengal", Midnapore: "West Bengal", Siliguri: "West Bengal",
};
/** Dialable Indian numbers only. A few published numbers are a digit short; those are left out rather than guessed. */
const dial = (raw: string) => {
  const d = raw.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
  if (/^[6-9]\d{9}$/.test(d)) return { label: `+91 ${d.slice(0, 5)} ${d.slice(5)}`, href: `tel:+91${d}` };
  if (/^0\d{10}$/.test(d)) return { label: d, href: `tel:${d}` };
  if (/^\d{10}$/.test(d)) return { label: `0${d}`, href: `tel:0${d}` };
  return null;
};
/** The branch offices published on the contact page. */
export const OFFICES: Office[] = pages.contact.blocks.flatMap((b, i, all) => {
  if (b.t !== "h") return [];
  const city = Object.keys(STATE).find((c) => b.x === c || (c === "Nagpur" && b.x.includes(c)));
  if (!city) return [];
  let text = "";
  for (let j = i + 1; all[j]?.t === "p"; j++) text += ` ${plain((all[j] as { x: string }).x)}`;
  text = text.replace(/[\u200e\u00a0]/g, " ").replace(/\s+/g, " ").trim();
  const cut = text.search(/\b(Contact Person|Phone|Mobile|Email)\b/i);
  const address = (cut < 0 ? text : text.slice(0, cut)).replace(/^SmartValue Limited\.?\s*(\([^)]*\))?\s*,?\s*/i, "").replace(/\s+,/g, ",").replace(/,(?=\S)/g, ", ").replace(/[,.\s]+$/, "").trim();
  const contact = cut < 0 ? "" : text.slice(cut);
  const phones = [...contact.replace(/[\w.]+\s?@[\w.]+/g, " ").matchAll(/\+?[\d(][\d\s()+-]{7,}\d/g)].map((m) => dial(m[0])).filter((p) => p !== null);
  return [{
    city, state: STATE[city], address, pin: address.match(/(\d{3}\s?\d{3})(?!\d)(?!.*\d{3}\s?\d{3}(?!\d))/)?.[1].replace(/\s/, "") ?? null,
    person: contact.match(/Contact Person:?\s*(Mrs?\.?\s*[A-Za-z ]+?)\s*(?=Phone|Mobile|Email|\.|$)/i)?.[1].replace(/^Mr\.?\s*/i, "Mr ").replace(/\bdhar\b/i, "Dhar").replace(/\bkumar\b/, "Kumar") ?? null,
    phones: phones.filter((p, k) => phones.findIndex((q) => q.href === p.href) === k), email: contact.match(/[\w.]+\s?@[\w.]+\w/)?.[0].replace(/\s/g, "") ?? null,
  }];
});
