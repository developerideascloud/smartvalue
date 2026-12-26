export type Lang = "en" | "hi";
export type Both = Record<Lang, string>;
export type Link = { label: string; href: string };
export type Source = { label: string; url: string; /** When this server last read or verified it. */ checked: string; live?: boolean };
export type ProductInfo = {
  /** Store slug, or the price list code when the product has no store page. */
  id: string; name: string; sku: string; price: number; listPrice: number | null; pack: string; image: string | null;
  category: string; href: string; source: string; listOnly: boolean; line: Both | null; made: Both | null; use: Both | null;
};
export type Card = { id: string; name: string; pack: string; price: number; listPrice: number | null; image: string | null; href: string; line?: string };
export type Detail = Card & { facts: { label: string; value: string }[] };
export type BranchCard = { city: string; state: string; address: string; phones: { label: string; href: string }[]; email: string | null; person: string | null; maps: string };
export type Kind = "greeting" | "product" | "choice" | "compare" | "branch" | "offers" | "training" | "support" | "faq" | "category" | "safety" | "passage" | "ai" | "fallback" | "ask";
export type Context = { products?: string[]; topic?: "product" | "branch" | "compare" };
export type Reply = {
  kind: Kind; text: string; detail?: Detail; cards?: Card[]; table?: { head: string[]; rows: string[][] }; branches?: BranchCard[]; image?: { src: string; alt: string };
  links?: Link[]; sources?: Source[]; suggestions?: string[]; context: Context;
};
export type Faq = { id: string; question: Both; answer: Both; alternatives: string[]; keywords: string[]; links: (Both & { href: string })[]; source: string; verified: string; timeSensitive?: boolean };
export type Passage = { page: string; title: string; text: string; url: string; checked: string };
export type Office = { city: string; state: string; address: string; pin: string | null; person: string | null; phones: { label: string; href: string }[]; email: string | null };
export type Fresh<T> = { value: T; checked: string; live: boolean };
export type Knowledge = {
  faqs: Faq[]; offices: Office[]; categories: { slug: string; name: string }[];
  products(): Promise<Fresh<ProductInfo[]>>;
  offers(): Promise<Fresh<{ title: string; rows: { code: string; name: string; price: string }[] }[]>>;
  training(): Promise<Fresh<{ src: string; alt: string; from: string | null; to: string | null } | null>>;
  passages(): Promise<Passage[]>;
  /** The contact page as published has changed since the branch list was verified. */
  contactChanged(): Promise<boolean>;
  now(): number;
};
export type Turn = { role: "user" | "assistant"; text: string };
