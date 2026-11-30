/**
 * Everything you would change for your own store lives here: the brand,
 * the pieces on the rail, the lookbook and the footer.
 *
 * Garment pictures: public/img/<id>-front.webp and <id>-back.webp, all cut
 * out on ONE shared frame (760 × 917, hanger hook at the top centre) so the
 * front and back line up when the garment turns around. See README.
 */

export const BRAND = {
  name: "HALE",
  season: "Autumn 26",
  currency: "KSh ",
  freeShippingOver: 10000,
  nav: ["Rail", "Lookbook", "Studio"],
};

/** 3800 → "KSh 3,800" */
export const money = (n: number) => `${BRAND.currency}${n.toLocaleString("en-US")}`;

/**
 * Pictures that live in public/img of THIS project. Any file not listed here
 * is still loaded from the demo's hosted pictures, so the site always runs.
 * When you add your own picture, put it in public/img and add its name here.
 */
export const LOCAL_IMAGES = [
  "09-front.webp", "09-back.webp", "09-flat.webp",
  "10-front.webp", "10-back.webp", "10-flat.webp",
  "model.webp",
];

export type Piece = {
  id: string;
  name: string;
  colour: string;
  kind: string;
  price: number;
  /** the room colour behind the piece when it is open */
  tint: string;
  fabric: string;
  fit: string;
  made: string;
  blurb: string;
  sizes: string[];
  soldOut?: string[];
  /** true once public/img/wear-<id>.webp (the model wearing it) and <id>-flat.webp exist: it then joins "Try it on" */
  tryOn?: boolean;
  /** true: not on the hero rail (it still opens from the lookbook and joins "Try it on"). Keep these LAST in PIECES. */
  offRail?: boolean;
};

const SIZES = ["XS", "S", "M", "L", "XL"];

export const PIECES: Piece[] = [
  { id: "02", name: "Hoodie", colour: "Oat", kind: "Jersey", price: 3800, tint: "#e6ddce", fabric: "Loopback cotton, 480 gsm", fit: "Boxy, cropped sleeve", made: "Portugal", sizes: SIZES,
    blurb: "Heavyweight loopback with a double-layer hood. No drawcord, no logo, nothing to fiddle with." },
  { id: "01", name: "Overshirt", colour: "Bone", kind: "Shirting", price: 4500, tint: "#e7e2d7", fabric: "Heavy cotton twill, 340 gsm", fit: "Relaxed, drops at the hip", made: "Portugal", sizes: SIZES, soldOut: ["XS"],
    blurb: "A shirt cut like a jacket. Two chest pockets, a deep back pleat and a twill that softens with every wash." },
  { id: "03", name: "Camp Shirt", colour: "Stone", kind: "Shirting", price: 3500, tint: "#dededa", fabric: "Washed linen", fit: "Straight, long sleeve", made: "Lithuania", sizes: SIZES, soldOut: ["XL"],
    blurb: "Stone-washed linen with a flat camp collar. Wear it buttoned to the top or open over a tee." },
  { id: "04", name: "Chore Jacket", colour: "Olive", kind: "Outerwear", price: 6000, tint: "#dcdecf", fabric: "Garment-dyed cotton canvas", fit: "Regular, room for a knit", made: "Portugal", sizes: SIZES,
    blurb: "The workwear classic in a dense canvas, dyed after sewing so every seam fades its own way. Three patch pockets, corozo buttons." },
  { id: "05", name: "Overcoat", colour: "Charcoal", kind: "Outerwear", price: 14000, tint: "#d9d7d4", fabric: "Wool and cashmere, 80/20", fit: "Long, single-breasted", made: "Italy", sizes: SIZES, soldOut: ["S"],
    blurb: "A long single-breasted coat in a brushed wool-cashmere. Half-lined so it sits right over a suit or a hoodie." },
  { id: "06", name: "Cable Knit", colour: "Navy", kind: "Knitwear", price: 5200, tint: "#d8dbe1", fabric: "Lambswool, 5 gauge", fit: "Regular, ribbed hem", made: "Scotland", sizes: SIZES,
    blurb: "Chunky lambswool cables, knitted on old hand-frames. Warm enough to wear as a jacket in October." },
  { id: "07", name: "Shirt Jacket", colour: "Rust", kind: "Outerwear", price: 5000, tint: "#ecdbcd", fabric: "8-wale cotton corduroy", fit: "Boxy, hip length", made: "Portugal", sizes: SIZES, soldOut: ["XS", "XL"],
    blurb: "Soft corduroy in a warm rust, with two flap pockets and a straight hem. Layers over the knit, under the coat." },
  { id: "08", name: "Bomber", colour: "Black", kind: "Outerwear", price: 6800, tint: "#dcdbd9", fabric: "Recycled nylon, padded", fit: "Classic, ribbed cuffs", made: "Portugal", sizes: SIZES,
    blurb: "A quiet bomber in a matte recycled nylon, lightly padded. Two-way zip and a hidden inside pocket." },
  // ── off the hero rail: the two outfits from the Kenyan model (lookbook and Try it on) ──
  { id: "09", name: "Westlands Suit", colour: "Black", kind: "Tailoring", price: 32000, tint: "#dcdbd9", fabric: "Wool-blend suiting", fit: "Slim, single-button", made: "Kenya", sizes: SIZES, offRail: true,
    blurb: "A sharp black two-piece for the boardroom and the evening after it. Worn here with a gold paisley tie and pocket square." },
  { id: "10", name: "Palm Camp Shirt", colour: "Cream", kind: "Shirting", price: 4200, tint: "#e8e2d2", fabric: "Linen-cotton, palm print", fit: "Relaxed, short sleeve", made: "Kenya", sizes: SIZES, offRail: true,
    blurb: "A relaxed camp-collar shirt in a palm print, made for Diani weekends. Wear it open over a tee or buttoned with khaki shorts." },
];

/** the pieces hanging on the hero rail and the closing rail */
export const RAIL = PIECES.filter((p) => !p.offRail);

// "Try it on" uses the original model for every piece on the rail (hosted pictures wear-<id>.webp and <id>-flat.webp)
RAIL.forEach((p) => { p.tryOn = true; });

export const HERO = {
  /** the headline under the rail: plain, then italic */
  title: ["The Autumn", "Rail"],
  line: "Eight pieces in cotton, wool and linen. Take one off the rail.",
};

/**
 * Try it on: the model in every piece that has `tryOn: true`.
 * public/img/wear-<id>.webp, all cut out on one 500 × 1402 frame so he
 * stands in exactly the same place. The pieces that fly onto him are
 * public/img/<id>-flat.webp.
 *
 * collar: where his collar sits, as a fraction of the picture height.
 * chest: how tall a piece is once it lands on him, as a fraction of the
 * picture height divided by how tall it is on its own picture.
 */
export const TRY_ON = {
  eyebrow: "Try it on",
  title: ["One man,", "eight pieces."],
  body: "Scroll, and the next piece comes off the rail and onto him. Same trousers, same trainers; only the top layer changes.",
  collar: 0.054,
  chest: 0.23,
};

/** the street picture that builds itself from tiles */
export const STREET = {
  image: "street.webp",
  title: ["Out the door", "by eight."],
  piece: "05",
};

/** the workshop picture that opens up and pulls back as you scroll */
export const STUDIO = {
  image: "studio.webp",
  /** the point the picture zooms out from, as fractions of its width and height */
  focus: { x: 0.42, y: 0.3 },
  title: ["Cut once.", "Worn for years."],
  body: "Every piece starts on this table: a paper pattern, a bolt of cloth and a pair of shears. We make a few hundred at a time and mend them for as long as you wear them.",
  piece: "07",
};

/** the photo strip that slides sideways */
export const STRIP = {
  eyebrow: "Out in it",
  title: ["Clothes for", "ordinary days."],
  items: [
    { image: "strip-1.webp", caption: "A slow morning", piece: "06" },
    { image: "strip-2.webp", caption: "On the coast path", piece: "02" },
    { image: "strip-3.webp", caption: "After the rain", piece: "08" },
    { image: "strip-4.webp", caption: "In the courtyard", piece: "03" },
    { image: "strip-5.webp", caption: "Eight cloths, one table", piece: null },
  ] as { image: string; caption: string; piece: string | null }[],
};

export const LOOKBOOK = {
  eyebrow: "Lookbook — 01",
  title: ["Worn,", "not styled."],
  body: "The black suit with a gold paisley tie, the look we keep reaching for from the office in Westlands to dinner after. So it is the one we photographed.",
  /** the piece the model is wearing, and where it sits on the picture (percent) */
  look: [{ id: "09", x: 56, y: 40 }],
};

export const PROMISES = [
  { n: "01", title: "Made in small runs", body: "Every piece is cut in batches of a few hundred, in workshops we have visited." },
  { n: "02", title: "Repairs for life", body: "Send it back with a broken button or a torn seam and we fix it for free." },
  { n: "03", title: "Returns in 30 days", body: "Try it at home. If it hangs wrong, send it back and we refund you." },
];

export const FOOTER = {
  /** the closing rail: every piece hangs here once more */
  railLine: "That's the whole rail",
  newsTitle: ["Hear when the", "rail changes."],
  newsBody: "One letter a season. New pieces, the workshops behind them, nothing else.",
  /** the giant name at the very bottom is filled with this picture */
  markImage: "strip-5.webp",
  columns: [
    { title: "Shop", links: ["Outerwear", "Shirting", "Knitwear", "Jersey"] },
    { title: "Studio", links: ["About", "Workshops", "Journal", "Stockists"] },
    { title: "Help", links: ["Shipping", "Returns", "Repairs", "Contact"] },
  ],
  visit: { title: "Visit", lines: ["The studio, Nairobi", "Thursday to Saturday", "11:00 – 19:00"] },
  social: ["Instagram", "Pinterest", "Journal"],
  note: "HALE is a demo brand. Clothing, names and prices are placeholders.",
};
