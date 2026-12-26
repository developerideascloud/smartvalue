/** Homepage V4 content. Every line comes from the store, the official October 2026 product catalogue, or a printed certificate. */
import { CATEGORIES } from "./site";

export type Mini = { slug: string; name: string; price: number; /** Set when the official price list prints another figure. */ listPrice?: number; image: string | null };

export const RANGE_PHOTO: Record<string, { alt: string; focus: string }> = {
  "health-and-wellness": { alt: "A family of four resting together on the grass", focus: "50% 60%" },
  "personal-care": { alt: "A smiling woman in soft morning light", focus: "88% 40%" },
  agriculture: { alt: "A farmer standing in a green and yellow field", focus: "12% 40%" },
  "food-and-beverages": { alt: "A family sharing curries at the table", focus: "45% 70%" },
  "home-care": { alt: "A woman wiping a bright kitchen counter", focus: "80% 40%" },
  lifestyle: { alt: "A man in a dark suit seated on a sofa", focus: "28% 40%" },
  "nourish-beauty-care": { alt: "A woman beside a set of Nurture make-up", focus: "72% 50%" },
  "educational-books-dvds": { alt: "Four students with books in a college corridor", focus: "40% 40%" },
};
/** The order set in the brief. */
export const RANGES = ["health-and-wellness", "personal-care", "agriculture", "food-and-beverages", "home-care", "lifestyle", "nourish-beauty-care", "educational-books-dvds"]
  .map((slug) => CATEGORIES.find((c) => c.slug === slug)!);

const MEDICAL = "as directed by a healthcare professional";
export const FEATURED = [
  { slug: "nourish-noni-kokum-plus-1000ml", line: "Noni blended with kokum", made: "Noni and kokum", pack: "1000 ml", use: `Mix 30 ml with a glass of water or another drink, ${MEDICAL}.`, page: 8 },
  { slug: "nurture-neem-and-aloevera-face-wash-125ml", line: "Daily face wash for fresh, clear-looking skin", made: "Neem and aloe vera", pack: "125 ml", use: "Apply on a wet face, massage gently and rinse.", page: 35 },
  { slug: "naturals-honey", line: "Pure and natural forest honey", made: "Forest honey", pack: "400 g", use: "Add 1 to 2 teaspoons to warm water or tea, or to taste.", page: 48 },
  { slug: "smartvalue-agroveera-granules-1-kg", line: "Organic soil conditioner for better root development", made: "Organic and mineral substances", pack: "1 kg", use: "Apply to soil as per the recommended dose.", page: 54 },
  { slug: "nurture-toner", line: "Helps soothe and tone your skin", made: "Rose, cucumber and green tea extract", pack: "100 ml", use: "Spray directly on the face and let it absorb.", page: 41 },
  { slug: "nourish-protein-powder-500gm", line: "Soy protein powder with vitamins and minerals", made: "Soy protein", pack: "500 g", use: `Mix 1 scoop, about 30 g, with milk, juice or a shake, ${MEDICAL}.`, page: 26 },
  { slug: "smart-shine-dishwash-bar-200gm-set-of-4", line: "Removes grease, leaves utensils sparkling", made: "Lemon extracts", pack: "200 g, set of 4", use: "Use directly on a wet sponge or utensil and scrub.", page: 50 },
  { slug: "nurture-red-onion-hair-oil-200-ml", line: "Helps reduce dryness and roughness", made: "Red onion", pack: "200 ml", use: "Massage in and leave before washing.", page: 37 },
  { slug: "naturals-garam-masala-100-gms", line: "Aromatic spice blend for classic Indian dishes", made: "Blended spices", pack: "100 g", use: "For curries, paneer dishes, pulao and gravies.", page: 46 },
  { slug: "smartvalue-travel-bag", line: "Spacious and durable, for everyday travel", made: "Not listed", pack: "1 bag", use: "Everyday travel.", page: 57 },
] as const;
export type FeaturedItem = Mini & { line: string; made: string; pack: string; use: string; page: number; sku: string; category: string; href: string; related: Mini[] };

export const CATALOGUE = {
  pages: 60, pdf: "https://smartvalue.biz/wp-content/uploads/2026/10/smartvalue-product-catalogue-_compressed.pdf",
  parts: [
    { from: 1, title: "Welcome", slug: null }, { from: 6, title: "Health and Wellness", slug: "health-and-wellness" }, { from: 31, title: "Personal Care", slug: "personal-care" },
    { from: 43, title: "Beauty Care", slug: "nourish-beauty-care" }, { from: 44, title: "Food and Beverages", slug: "food-and-beverages" }, { from: 49, title: "Home Care", slug: "home-care" },
    { from: 52, title: "Agriculture", slug: "agriculture" }, { from: 56, title: "Lifestyle", slug: "lifestyle" }, { from: 58, title: "Educational Books", slug: "educational-books-dvds" },
  ],
} as const;

/** No founding year is published, so the first stage carries none. */
export const HISTORY = [
  { id: "foundation", label: "Foundation", year: null, title: "One clear purpose", text: "SmartValue was set up to spread knowledge in society and help people choose value-for-money products for healthy and better living.", src: "catalogue-globe", w: 1440, h: 960, alt: "Globe wrapped in green leaves, from the cover of the SmartValue product catalogue" },
  { id: "expansion", label: "Expansion", year: "2011", title: "The network travels", text: "Associates travelled together to Switzerland, London and Paris in 2011. By 2014 the network was meeting at Lakshya in New Delhi.", src: "paris-2011", w: 1920, h: 1276, alt: "SmartValue associates on a boat in Paris, 2011" },
  { id: "innovation", label: "Innovation", year: "2021", title: "New products, recognised", text: "The 1000 weeks celebration in Mumbai put new products such as Protein Life Vanilla on stage. In 2021 SmartValue was named best innovative brand in health and wellness at the Aatma-Nirbhar Bharat Awards.", src: "launch-mumbai", w: 1600, h: 1067, alt: "Protein Life Vanilla unveiled on stage at the 1000 weeks celebration, JW Marriott, Mumbai" },
  { id: "recognition", label: "Recognition", year: "2025", title: "Most trusted wellness company", text: "The Dynergic Award 2025 named SmartValue India’s most trusted wellness company of the year, adding to awards and records received since 2017.", src: "../awards/dynergic", w: 1036, h: 1240, alt: "Dynergic Award 2025 trophy", contain: true },
  { id: "present", label: "Present", year: "2026", title: "25 years, one stadium", text: "Vijayee Bhav 2026 brought the network to the Netaji Subhash Chandra Bose Indoor Stadium in Kolkata to celebrate 25 years.", src: "kolkata-2026", w: 1920, h: 1280, alt: "The crowd at Vijayee Bhav 2026, Netaji Subhash Chandra Bose Indoor Stadium, Kolkata" },
] as const;

const NONI = ["nourish-noni-kokum-plus-500ml", "nourish-noni-premium-plus", "nourish-noni-gold-plus"];
/** Only where the film itself names the product. */
export const VIDEO_PRODUCTS: Record<string, readonly string[]> = {
  WLNfNeXH5ew: ["nourish-protein-powder-500gm", "nourish-protein-powder-200gm"], RAimctLPoH4: ["nourish-noni-kokum-plus-1000ml", "nourish-noni-kokum-plus-500ml"],
  MEys2GFX__k: NONI, PY7Q65PRG2Y: NONI, Geote7cW4Ac: NONI, xqiflvdBnF4: NONI, "6Kpmx1YtMmU": NONI, "8kPR0qOpsvI": NONI, bARHPw7mY70: NONI, fFkFtrpGlXE: NONI,
  vQpVeuMzfw8: ["smartvalue-agroveera-plus-500-ml", "smartvalue-agrolizer82-250ml"],
  ELkVFSx0pm8: ["nourish-noni-premium-plus", "nourish-protein-life-chocolate-1-kg"], Rr5J7jajqiM: ["nourish-noni-premium-plus", "nourish-spirulina-capsules-90-nos"],
  HO5vFTthkEo: ["nurture-noni-gold-facial-kit", "nourish-panch-tulsi-drops-20-ml"],
};

export type Story = { id: string; title: string; role: string };
/** Films, names and ranks as published on the testimonials page. */
export const STORIES: { id: string; label: string; items: Story[] }[] = [
  { id: "customers", label: "Customers", items: [
    { id: "ELkVFSx0pm8", title: "Noni Premium Plus and Protein Life", role: "Customer feedback" }, { id: "vQpVeuMzfw8", title: "Agroveera and Agrolizer", role: "Farmers’ feedback" },
    { id: "Rr5J7jajqiM", title: "Noni Premium Plus and Spirulina", role: "Customer feedback" }, { id: "HO5vFTthkEo", title: "Noni Gold Facial Kit", role: "Customer feedback" },
    { id: "xqiflvdBnF4", title: "Noni juice", role: "Customer feedback" }, { id: "LEdDSG9iczo", title: "Nourish healthcare products", role: "Customer feedback" },
    { id: "6Kpmx1YtMmU", title: "Nourish Noni, four customers", role: "Customer feedback" }, { id: "fFkFtrpGlXE", title: "Nourish Noni, four more customers", role: "Customer feedback" },
    { id: "8kPR0qOpsvI", title: "Nourish Noni, three customers", role: "Customer feedback" }, { id: "bARHPw7mY70", title: "Nourish Noni, three more customers", role: "Customer feedback" } ] },
  { id: "associates", label: "Associates", items: [
    { id: "AjFEdvSQRsI", title: "Biswanath Bhowmik", role: "Royal Ambassador" }, { id: "0NLVd1j21e4", title: "Rana Sarkar", role: "Elite Ambassador" }, { id: "a5hA2SkNWCo", title: "Sujoy Roy", role: "Ace Ambassador" },
    { id: "R1u5VQM0gzg", title: "Amit Roy", role: "Ace Ambassador" }, { id: "h5fWxdRdj5M", title: "Arvind Kumar Jaiswal", role: "Imperial King" }, { id: "E4iL4eAG1Jo", title: "Bikash Ghosh", role: "Imperial King" },
    { id: "iuGTwfXUwfw", title: "Debanjan Sarangi", role: "Prince" }, { id: "2tmkkgHWVWY", title: "Soumitra Kundu", role: "Prince" }, { id: "CSJrY0CvCxY", title: "Partha Bhowmick", role: "Crown" } ] },
];
