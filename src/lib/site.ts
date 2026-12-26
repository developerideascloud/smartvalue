/** Company facts, links and homepage content. Everything here comes from the live SmartValue site. */

export const LINKS = {
  login: "https://smartoffice.svl.biz/SmartOffice/Account/Login?returnUrl=%2FSmartOffice",
  register: "https://erp.svl.biz/registration/",
  loyalty: "https://erp.svl.biz/registration/RegistrationForLoyaltyCustomer",
  store: "https://www.smartdirect.in/",
  kyc: "https://smartvalue.biz/wp-content/uploads/2021/05/KYC-ji-word_Curved.pdf",
  iso: "https://smartvalue.biz/wp-content/uploads/2022/07/iso-renewed.pdf",
  splPdf: "https://smartvalue.biz/wp-content/uploads/2026/10/SPL17-Document.pdf",
} as const;

export const CONTACT = {
  tollFree: "1800-296-1133",
  tollFreeHref: "tel:18002961133",
  landline: "0124-4784784",
  landlineHref: "tel:01244784784",
  email: "support@svpsl.in",
  hours: "9:00 am to 6:30 pm, on all working days",
  address: ["SmartValue Limited", "M-17, Second Floor, Lajpat Nagar – II", "New Delhi – 110 024"],
} as const;

export const SOCIAL = [
  { name: "Facebook", href: "https://www.facebook.com/smartvaluelimitedindia/" },
  { name: "Instagram", href: "https://www.instagram.com/smartvaluelimitedindia/" },
  { name: "LinkedIn", href: "https://www.linkedin.com/company/smart-value-limited-india/" },
  { name: "YouTube", href: "https://www.youtube.com/SmartValueLimitedIndia" },
  { name: "X", href: "https://twitter.com/svpslindia" },
] as const;

export const ANNOUNCEMENT =
  "SmartValue never guarantees any job / scholarship to their associates in any industry / company. In case anybody commits you of any such thing, please get in touch with us immediately on 1800 296 1133 or write us at support@svpsl.in";

export type Category = { slug: string; name: string; image?: string };
export const CATEGORIES: Category[] = [
  { slug: "health-and-wellness", name: "Health and Wellness", image: "/images/categories/health-and-wellness.webp" },
  { slug: "personal-care", name: "Personal Care", image: "/images/categories/personal-care.webp" },
  { slug: "agriculture", name: "Agriculture", image: "/images/categories/agriculture.webp" },
  { slug: "food-and-beverages", name: "Food and Beverages", image: "/images/categories/food-and-beverages.webp" },
  { slug: "home-care", name: "Home Care", image: "/images/categories/home-care.webp" },
  { slug: "lifestyle", name: "Lifestyle", image: "/images/categories/lifestyle.webp" },
  { slug: "nourish-beauty-care", name: "Beauty Care", image: "/images/categories/nourish-beauty-care.webp" },
  { slug: "educational-books-dvds", name: "Educational Books and DVDs", image: "/images/categories/educational-books-dvds.webp" },
  { slug: "bsm", name: "BSM" },
];
export const categoryHref = (slug: string) => `/product-category/${slug}`;
export const categoryName = (slug: string) => CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;

export type NavItem = { label: string; href: string; mega?: boolean; children?: { label: string; href: string }[] };
export const NAV: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us" },
  {
    label: "Smart Opportunity", href: "/smart-opportunity",
    children: [
      { label: "Overview", href: "/smart-opportunity" },
      { label: "Sales and Marketing Strategy", href: "/smart-opportunity/sales-and-marketing-strategy" },
      { label: "How to Get Associated", href: "/smart-opportunity/how-to-get-associated" },
      { label: "Rewards and Recognition", href: "/smart-opportunity/rewards-and-recognition" },
    ],
  },
  {
    label: "Products", href: "/products", mega: true,
    children: [
      { label: "All products", href: "/products" },
      { label: "Brands", href: "/brands" },
      { label: "Products price list", href: "/products-price-list" },
    ],
  },
  {
    label: "Offers", href: "/offers",
    children: [
      { label: "Offers", href: "/offers" },
      { label: "Achievers", href: "/achievers" },
      { label: "What’s Hot", href: "/whats-hot" },
    ],
  },
  {
    label: "Gallery", href: "/events",
    children: [
      { label: "Awards", href: "/awards" },
      { label: "Events", href: "/events" },
      { label: "International and Domestic Trips", href: "/trips" },
      { label: "Media Coverage", href: "/media-coverage" },
      { label: "Testimonials", href: "/testimonials" },
      { label: "Car Achievement", href: "/car-achievement" },
    ],
  },
  { label: "Training Schedule", href: "/training-schedule" },
  { label: "CSR Activity", href: "/csr-activity" },
  {
    label: "Contact", href: "/contact",
    children: [
      { label: "Contact", href: "/contact" },
      { label: "Branch Offices", href: "/contact#branches" },
      { label: "Grievance", href: "/grievance" },
    ],
  },
];

/** A dated campaign. It disappears from the offers and popup outside these dates (IST). */
export const SPL17 = {
  id: "spl-17",
  title: "SPL 17 rewards",
  text: "A cruise, gifts and regional tours. The offer runs from 12 October 2026 to 28 February 2027.",
  image: "/images/spl-17-rewards-offer.webp",
  alt: "SmartValue SPL 17 offer: rewards are 1. a cruise with Goa, 2. a gift, 3. regional tours. Duration 20 weeks, 12/10/2026 to 28/02/2027.",
  starts: "2026-10-12T00:00:00+05:30",
  ends: "2027-02-28T23:59:59+05:30",
} as const;
export const isActive = (c: { starts: string; ends: string }, now = Date.now()) =>
  now >= Date.parse(c.starts) && now <= Date.parse(c.ends);

export type Slide = { id: string; label: string; href: string; /** Everything printed on the banner. */ alt: string; image: string; phone: string; h: number };
const banner = (id: string, slug: string, label: string, h: number, alt: string): Slide => ({ id, label, h, alt, href: categoryHref(slug), image: `/images/hero/${id}.webp`, phone: `/images/hero/${id}-phone.webp` });
/** The four supplied hero banners, in the order set by the client. */
export const SLIDES: Slide[] = [
  banner("hero-wellness", "health-and-wellness", "Wellness", 624, "Wellness begins with everyday care. Nourish from within, nurture from outside. Explore Health and Wellness."),
  banner("hero-beauty", "nourish-beauty-care", "Beauty Care", 610, "Fresh skin, natural glow. Make everyday skincare your ritual. Explore Beauty Care."),
  banner("hero-agriculture", "agriculture", "Agriculture", 609, "Growing together, farming smarter. SmartValue agricultural essentials for every season. Explore Agriculture."),
  banner("hero-home-care", "home-care", "Home Care", 609, "Freshness in every wash. Make everyday laundry feel fresh and bright. Explore Home Care."),
];

export const BRANDS = [
  { name: "Nourish", src: "nourish", w: 520, h: 134, href: "/products?brand=Nourish", scale: 1 },
  { name: "Nurture", src: "nurture", w: 516, h: 320, href: "/products?brand=Nurture", scale: 1.75 },
  { name: "Agroveera Plus", src: "agroveera-plus", w: 520, h: 195, href: "/products?brand=Agroveera", scale: 1.15 },
  { name: "Smart Kavach", src: "smart-kavach", w: 520, h: 88, href: "/products?brand=Smart+Kavach", scale: 0.72 },
  { name: "Agrolizer 82", src: "agrolizer-82", w: 520, h: 51, href: "/products?brand=Agrolizer", scale: 0.45 },
  { name: "AgroSmart", src: "agrosmart", w: 253, h: 96, href: "/product-category/agriculture", scale: 1.3 },
  { name: "LeMart", src: "lemart", w: 520, h: 261, href: "/brands", scale: 1.4 },
  { name: "Smart Podcast", src: "smart-podcast", w: 289, h: 320, href: "/brands", scale: 2.1 },
] as const;

export const AWARDS = [
  { src: "pride-of-bharat", w: 195, h: 293, title: "Pride of Bharat Award", text: "For providing value for money products in India." },
  { src: "aatma-nirbhar", w: 675, h: 900, title: "Aatma-Nirbhar Bharat Awards", text: "The best innovative brand in health and wellness." },
  { src: "dynergic", w: 752, h: 900, title: "Dynergic Award", text: "India’s most trusted wellness company of the year." },
  { src: "record-helmet", w: 663, h: 900, title: "Indian World Record: largest helmet with humans", text: "Presented for a formation that involved 8,000 students." },
  { src: "record-water", w: 663, h: 900, title: "Indian World Record: Save Water, Save Yourselves", text: "Recognised for its water conservation campaign." },
  { src: "worlds-greatest-brands", w: 900, h: 646, title: "World’s Greatest Brands", text: "Awarded as World’s Greatest Brands of the Year." },
  { src: "best-msme", w: 798, h: 900, title: "India’s 5000 Best MSME Award", text: "Awarded as one of India’s 5000 best MSMEs." },
  { src: "covid-warriors", w: 900, h: 676, title: "Covid Warriors Award", text: "For best services in healthcare supplements and products." },
  { src: "make-in-india", w: 784, h: 900, title: "Make in India Emerging Leader", text: "Winner of Make in India Emerging Leader 2020." },
  { src: "signature-brands", w: 847, h: 900, title: "India’s Signature Brands 2020", text: "Recognised among India’s Signature Brands." },
  { src: "ghp", w: 900, h: 713, title: "GHP Fitness and Nutrition Award", text: "Best health and wellness product retailer, New Delhi." },
  { src: "greetech", w: 870, h: 900, title: "MSMECCII Greetech Asia Award", text: "Presented by the MSME Chamber of Commerce and Industry of India." },
] as const;

export const JOURNEY = [
  {
    id: "strategy", title: "Sales and Marketing Strategy", href: "/smart-opportunity/sales-and-marketing-strategy", cta: "Read the strategy",
    text: "The plan is built around selling SmartValue products as an Independent Business Associate (IBA). Merchandising profit is the difference between the MRP and the associate price.",
  },
  {
    id: "associate", title: "How to Get Associated", href: "/smart-opportunity/how-to-get-associated", cta: "See how to register",
    text: "We encourage you to buy and use our products first. Registration is online and free of cost, and gives you a unique Smart ID.",
  },
  {
    id: "incentives", title: "Sales Incentives", href: "/smart-opportunity/sales-and-marketing-strategy", cta: "Understand incentives",
    text: "Sales incentives are based on the products you and your team sell. No commission is paid for referring people to become an IBA.",
  },
  {
    id: "rewards", title: "Rewards and Recognition", href: "/smart-opportunity/rewards-and-recognition", cta: "View ranks and pins",
    text: "Hard work is recognised at every stage, with pins, certificates and a listing on the SmartValue website.",
  },
] as const;
export const INCOME_NOTE =
  "A SmartValue IBA ship is not an employment / job and not a monthly income guarantee scheme. Income as a sales commission is directly proportionate to the sale of SmartValue products.";

export const OFFERS = [
  {
    id: "offers", label: "Latest Offers", title: "SPL 17 combo offers", href: "/offers", cta: "View all combos", campaign: SPL17,
    text: "Retail combos across agriculture, wellness and online courses, each with its combo code and MRP.",
    image: SPL17.image, w: 1092, h: 716, ground: "#7a0312", alt: SPL17.alt, fit: "contain",
  },
  {
    id: "hot", label: "What’s Hot", title: "SIP Combo", href: "/whats-hot", cta: "See what’s hot",
    text: "The Complete Health and Care Combo and the Smart Pro AI course fee combo.",
    image: "/images/sip-combo-additional-2000-offer.webp", w: 1087, h: 708, ground: "#6d0408", alt: "SmartValue SIP Combo offer: big chance to earn an additional ₹2,000 with new 100 VP combo. Shown with Noni Kokum Plus, Ortho Noni Juice, spirulina, immunity tablets, hair tonic oil, shampoo and charcoal toothpaste.", fit: "contain",
  },
  {
    id: "events", label: "Events", title: "Vijayee Bhav 2026, Kolkata", href: "/events", cta: "Browse all events",
    text: "Netaji Subhash Chandra Bose Indoor Stadium, Kolkata, and every Lakshya and milestone celebration before it.",
    image: "/images/world/kolkata-audience.webp", w: 1600, h: 1066, alt: "Audience holding up phone lights at Vijayee Bhav 2026 in Kolkata", fit: "cover",
  },
  {
    id: "trips", label: "Trips", title: "International and domestic trips", href: "/trips", cta: "Browse all trips",
    text: "Achievers’ trips from Switzerland, London and Paris in 2011 to Dubai and Goa.",
    image: "/images/world/dubai-2024.webp", w: 1600, h: 1200, alt: "SmartValue group at the airport with a Dubai 2024 banner", fit: "cover",
  },
] as const;

export type Video = { id: string; title: string };
export const VIDEOS: { id: string; title: string; items: Video[] }[] = [
  { id: "journey", title: "25 Years Journey", items: [{ id: "9n5449Bv6-M", title: "SmartValue celebrates 25 years of excellence" }] },
  { id: "corporate", title: "Corporate Video", items: [{ id: "l1ZyoWmmxUA", title: "SmartValue corporate video" }] },
  { id: "juice", title: "Juice", items: [{ id: "Geote7cW4Ac", title: "Nourish Noni, now on TV" }] },
  {
    id: "vijayee-bhav", title: "Vijayee Bhav Celebration",
    items: [
      { id: "v97No1MA3As", title: "Vijayee Bhav Kolkata: event glimpses" },
      { id: "l1ZyoWmmxUA", title: "Vijayee Bhav 2026 Kolkata: 25 years of excellence" },
    ],
  },
  {
    id: "testimonials", title: "Testimonials",
    items: [
      { id: "xqiflvdBnF4", title: "Noni juice testimonial" },
      { id: "vQpVeuMzfw8", title: "Feedback from our happy farmers" },
    ],
  },
  {
    id: "products", title: "Products",
    items: [
      { id: "WLNfNeXH5ew", title: "Nourish Protein Powder" },
      { id: "MEys2GFX__k", title: "Nourish Noni TV advertisement" },
      { id: "PY7Q65PRG2Y", title: "SmartValue launches Nourish Noni TV ads" },
      { id: "RAimctLPoH4", title: "Nourish Advance Noni Kokum Plus" },
      { id: "aEdyKCFzioI", title: "Ortho Noni Juice" },
    ],
  },
];

export const WORLD = [
  { title: "Achievers", text: "Recognition lists for every financial year.", href: "/achievers", image: "/images/world/achievers.webp", alt: "Achievers on stage at the Star Summit 2026" },
  { title: "Leaders and Associates Achievement Videos", text: "Associates and the vehicles they have brought home.", href: "/car-achievement", image: "/images/world/car-achiever.webp", alt: "A SmartValue car achiever" },
  { title: "Testimonials", text: "Leaders speak in their own words.", href: "/testimonials", image: "/images/video/xqiflvdBnF4.webp", alt: "Still from a Noni juice testimonial video" },
  { title: "Media Coverage", text: "SmartValue in The Tribune, ANI and regional newspapers.", href: "/media-coverage", image: "/images/world/press.webp", alt: "Newspaper clipping: awareness programme to reduce plastic pollution held" },
] as const;

export const OFFICERS = [
  { role: "Chief Compliance Officer", topic: "Compliance", name: "Mr. S Krishnamourthy", phone: "0124-4784700", email: "cco@svpsl.in" },
  { role: "Grievance Officer", topic: "Grievances", name: "Mr. Trimurthy Ragi", phone: "0124-4784700", email: "grievance@svpsl.in" },
  { role: "Nodal Officer", topic: "Nodal Officer", name: "Mr. Gaurav Singh", phone: "0124-4784700", email: "nodalofficer@svpsl.in" },
] as const;
