/** The product showcase. Every line comes from the store page, the printed pack or the official October 2026 catalogue. No prices here. */
export type Spot = { x: number; y: number; title: string; text: string };
export type Show = {
  slug: string; name: string; line: string; facts: readonly string[]; made: string; label?: string;
  /** Pack photograph with its native size, and its share of the stage height in %. */
  pack: string; w: number; h: number; size: number; alt: string;
  tone: string; accent: string; decor: "aloe" | "rings" | "splash" | "grass" | "soy" | "petals" | "petals2" | "leaf";
  spots: readonly Spot[];
};
const DOCTOR = "as directed by a healthcare professional";
export const SHOWCASE: readonly Show[] = [
  {
    slug: "nurture-aloevera-soap-100-gm-set-of-5", name: "Nurture Aloe Vera Soap", line: "Aloe care for every day, pressed into a smooth white bar.",
    facts: ["Gently cleanses", "Keeps skin soft and fresh", "Five soaps in a set"], made: "Aloe vera",
    pack: "soap", w: 1500, h: 1230, size: 76, alt: "Nurture Aloe Vera Soap carton with a white soap bar", tone: "#f5ebdb", accent: "#7f9a60", decor: "aloe",
    spots: [
      { x: 80, y: 27, title: "Aloe leaves", text: "Aloe leaves contain beta carotene, vitamin C and vitamin E." },
      { x: 12, y: 69, title: "Soft, fresh skin", text: "Gently cleanses and keeps your skin soft and fresh." },
      { x: 48, y: 88, title: "How to use", text: "Use daily on wet skin, lather gently and rinse." },
      { x: 42, y: 8, title: "In the pack", text: "Five soaps of 100 g each, sold as one set." },
    ],
  },
  {
    slug: "nourish-noni-premium-plus", name: "Nourish Noni Premium Plus", line: "Noni juice with the added goodness of kokum and ashwagandha.",
    facts: ["Noni, kokum and ashwagandha", "A daily wellness drink", "500 ml bottle"], made: "Noni, kokum, ashwagandha",
    pack: "noni", w: 220, h: 629, size: 92, alt: "Nourish Noni Premium Plus bottle, 500 ml", tone: "#e9e2f1", accent: "#8a6aa8", decor: "rings",
    spots: [
      { x: 98, y: 36, title: "Noni at the centre", text: "Noni juice, made for your daily wellness routine." },
      { x: 2, y: 62, title: "Kokum and ashwagandha", text: "Blended with kokum and ashwagandha, as printed on the bottle." },
      { x: 98, y: 85, title: "How to use", text: `Mix 30 ml with a glass of water or another drink, ${DOCTOR}.` },
    ],
  },
  {
    slug: "nourish-protein-powder-500gm", name: "Nourish Protein Powder", line: "Soy protein powder with vitamins and minerals for everyday nutrition.",
    facts: ["Soy protein", "With vitamins and minerals", "500 g jar"], made: "Soy protein, vitamins, minerals",
    pack: "protein", w: 412, h: 900, size: 88, alt: "Nourish Protein Powder jar, 500 g", tone: "#f1e4cd", accent: "#b48a43", decor: "soy",
    spots: [
      { x: 97, y: 33, title: "Soy protein", text: "Soy protein with essential amino acids." },
      { x: 3, y: 60, title: "Vitamins and minerals", text: "Vitamins and minerals are added to the blend." },
      { x: 97, y: 84, title: "How to use", text: `Mix 1 scoop, about 30 g, with milk, juice or a shake, ${DOCTOR}.` },
    ],
  },
  {
    slug: "nourish-wheat-grass-juice-500-ml", name: "Nourish Wheat Grass Juice", line: "Wheat grass juice enriched with moringa and curry leaves.",
    facts: ["Wheat grass and moringa", "With amla and curry leaves", "500 ml bottle"], made: "Wheat grass, moringa leaf, amla, curry leaves",
    pack: "wheatgrass", w: 224, h: 706, size: 92, alt: "Nourish Wheat Grass Juice bottle, 500 ml", tone: "#dfead4", accent: "#6f9440", decor: "grass",
    spots: [
      { x: 98, y: 37, title: "Wheat grass", text: "Wheat grass juice is the base of the blend." },
      { x: 2, y: 63, title: "Three more greens", text: "Moringa leaf, amla fruit and curry leaves complete the blend." },
      { x: 98, y: 86, title: "How to use", text: `Mix 20 to 30 ml with lukewarm water once or twice daily, ${DOCTOR}.` },
    ],
  },
  {
    slug: "nourish-women-care", name: "Nourish Women Care", line: "An ayurvedic tablet that brings eight herbs together for women.",
    facts: ["Eight ayurvedic herbs", "Made for women", "60 tablets"], made: "Eight ayurvedic herbs",
    pack: "women-care", w: 376, h: 695, size: 84, alt: "Nourish Women Care bottle, 60 tablets", tone: "#f8e3df", accent: "#c97f7b", decor: "petals",
    spots: [
      { x: 97, y: 36, title: "Eight herbs", text: "A blend of eight ayurvedic herbs in one tablet." },
      { x: 3, y: 64, title: "Ayurvedic medicine", text: "Sold as an ayurvedic proprietary medicine. Follow the directions on the pack." },
      { x: 97, y: 87, title: "In the pack", text: "60 tablets in one bottle." },
    ],
  },
  {
    slug: "nourish-omega-3-fatty-acid-60-capsules", name: "Nourish Omega-3 Fatty Acid", line: "Omega-3 and vitamin E in one capsule.",
    facts: ["Omega-3 fatty acid", "With vitamin E", "60 capsules"], made: "Omega-3 fatty acid, vitamin E",
    pack: "omega", w: 382, h: 697, size: 84, alt: "Nourish Omega 3 Fatty Acid bottle, 60 capsules", tone: "#dce8f2", accent: "#6d96b8", decor: "rings",
    spots: [
      { x: 97, y: 36, title: "Omega-3", text: "Omega-3 fatty acid in a capsule." },
      { x: 3, y: 64, title: "Vitamin E", text: "Vitamin E is part of the formula." },
      { x: 97, y: 87, title: "In the pack", text: `60 capsules in one bottle. Take them ${DOCTOR}.` },
    ],
  },
  {
    slug: "nourish-karela-jamun-juice-500-ml", name: "Nourish Karela Jamun Juice", line: "Bitter gourd juice blended with jamun seed extract.",
    facts: ["Karela and jamun seed", "No artificial additives", "500 ml bottle"], made: "Karela juice, jamun seed extract",
    pack: "karela", w: 228, h: 700, size: 92, alt: "Nourish Karela Jamun Juice bottle, 500 ml", tone: "#e6eddf", accent: "#4f7f4a", decor: "splash",
    spots: [
      { x: 98, y: 37, title: "Karela", text: "Juice of karela, also known as bitter gourd." },
      { x: 2, y: 62, title: "Jamun seed", text: "Extract of jamun seeds is blended in." },
      { x: 98, y: 86, title: "How to use", text: `Mix 30 ml with a glass of water once or twice daily, ${DOCTOR}.` },
    ],
  },
  {
    slug: "smartvalue-agroveera-plus-500-ml", name: "SmartValue Agroveera Plus", line: "A premium biostimulant for healthier crops.",
    facts: ["Premium biostimulant", "Dilute and spray", "500 ml bottle"], made: "Premium biostimulant for crops", label: "Product type",
    pack: "agroveera", w: 173, h: 522, size: 86, alt: "SmartValue Agroveera Plus bottle, 500 ml", tone: "#dfe3c6", accent: "#5d7a2b", decor: "leaf",
    spots: [
      { x: 98, y: 34, title: "Biostimulant", text: "A premium biostimulant made for healthier crops." },
      { x: 2, y: 60, title: "How to use", text: "Dilute as per the recommended dosage and spray on your crops." },
      { x: 98, y: 85, title: "In the pack", text: "500 ml in one bottle." },
    ],
  },
  {
    slug: "nurture-red-onion-hair-oil-200-ml", name: "Nurture Red Onion Hair Oil", line: "Red onion hair oil that helps reduce dryness and roughness.",
    facts: ["With red onion", "Paraben free", "No added colour"], made: "Red onion",
    pack: "onion-oil", w: 435, h: 708, size: 86, alt: "Nurture Red Onion Hair Oil bottle and carton, 200 ml", tone: "#f4e0d6", accent: "#a5434a", decor: "rings",
    spots: [
      { x: 98, y: 26, title: "Red onion", text: "An oil made with red onion, for hair that feels less dry and rough." },
      { x: 2, y: 78, title: "Kept simple", text: "Paraben free, with no added colour." },
      { x: 53, y: 52, title: "How to use", text: "Massage in and leave before washing." },
    ],
  },
  {
    slug: "nurture-toner", name: "Nurture Toner", line: "Helps soothe and tone your skin with rose, cucumber and green tea.",
    facts: ["Rose, cucumber, green tea", "Suitable for all skin types", "100 ml spray"], made: "Rose, cucumber and green tea extract",
    pack: "toner", w: 367, h: 699, size: 86, alt: "Nurture Toner spray bottle and carton, 100 ml", tone: "#f3e4ee", accent: "#b987a6", decor: "petals2",
    spots: [
      { x: 4, y: 52, title: "Three plant extracts", text: "Rose, cucumber and green tea extracts come together in one toner." },
      { x: 97, y: 40, title: "How to use", text: "Spray directly on the face and let it absorb." },
      { x: 6, y: 86, title: "For all skin types", text: "Suitable for all skin types, as printed on the pack." },
    ],
  },
];
