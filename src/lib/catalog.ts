/**
 * Single source of truth for everything CottonFusion sells.
 * All prices are in US cents. Edit this file to change the offer;
 * the configurator, the cart and the server-side pricing all read from here.
 */

export type ProductId = "tee" | "hoodie" | "crewneck" | "joggers" | "fabric";
export type MaterialId = "organic-cotton" | "cotton-blend" | "heavy-fleece" | "cotton-canvas" | "poly-twill";
export type MethodId = "dtg" | "screen" | "fabric-digital";
export type PlacementId =
  | "front"
  | "back"
  | "left-chest"
  | "right-chest"
  | "left-sleeve"
  | "right-sleeve"
  | "back-neck"
  | "hood"
  | "left-leg"
  | "right-leg"
  | "left-leg-back"
  | "right-leg-back"
  | "custom"
  | "all-over";

/** Which side of the garment a print sits on ("other" = customer describes it). */
export type PlacementView = "front" | "back" | "other";

export interface Size {
  id: string;
  label: string;
  /** Added to the unit price for this size. */
  upcharge: number;
}

export interface Material {
  id: MaterialId;
  name: string;
  description: string;
  upcharge: number;
  /** Print methods that work well on this material. */
  methods: MethodId[];
}

export interface Method {
  id: MethodId;
  name: string;
  short: string;
  description: string;
  /** Per-unit price for one print in each placement. */
  placementPrice: Partial<Record<PlacementId, number>>;
  /** One-time fee per placement (e.g. screens). 0 = none. */
  setupFeePerPlacement: number;
  setupFeeLabel?: string;
  /** Minimum total quantity for this method. */
  minQuantity: number;
}

export interface Placement {
  id: PlacementId;
  name: string;
  maxSize: string;
  view: PlacementView;
  /** The customer must describe where to print (free text). */
  needsNote?: boolean;
}

export interface GarmentColor {
  id: string;
  name: string;
  hex: string;
  /** True when artwork needs a white underbase (dark garments). */
  dark: boolean;
}

export interface Product {
  id: ProductId;
  name: string;
  tagline: string;
  description: string;
  basePrice: number;
  unit: "piece" | "yard";
  materials: MaterialId[];
  placements: PlacementId[];
  colors: string[];
  sizes: Size[];
}

export const CURRENCY = "usd";

export const COLORS: GarmentColor[] = [
  { id: "linen", name: "Linen", hex: "#EDE6D6", dark: false },
  { id: "black", name: "Black", hex: "#1F1F1F", dark: true },
  { id: "forest", name: "Forest", hex: "#2F5D4A", dark: true },
  { id: "oat", name: "Oat", hex: "#D9CDB4", dark: false },
  { id: "clay", name: "Clay", hex: "#C8693F", dark: true },
  { id: "olive", name: "Olive", hex: "#6B6B3A", dark: true },
  { id: "espresso", name: "Espresso", hex: "#4A3426", dark: true },
  { id: "natural", name: "Natural", hex: "#F5F0E4", dark: false },
];

export const MATERIALS: Material[] = [
  {
    id: "organic-cotton",
    name: "100% organic cotton",
    description: "Soft, breathable, GOTS certified. The best canvas for detailed prints.",
    upcharge: 0,
    methods: ["dtg", "screen"],
  },
  {
    id: "cotton-blend",
    name: "Cotton / recycled poly blend",
    description: "60/40 blend. Holds its shape, resists shrinking, slightly sporty feel.",
    upcharge: 0,
    methods: ["screen"],
  },
  {
    id: "heavy-fleece",
    name: "Heavyweight organic fleece",
    description: "400 gsm brushed-back fleece. Warm, structured, built to last.",
    upcharge: 600,
    methods: ["dtg", "screen"],
  },
  {
    id: "cotton-canvas",
    name: "Organic cotton canvas",
    description: "Mid-weight woven cotton, 58\" wide. For bags, cushions and upholstery.",
    upcharge: 0,
    methods: ["fabric-digital"],
  },
  {
    id: "poly-twill",
    name: "Recycled poly twill",
    description: "Smooth, vivid colour, 58\" wide. Ideal for banners, linings and sportswear.",
    upcharge: 0,
    methods: ["fabric-digital"],
  },
];

export const METHODS: Method[] = [
  {
    id: "dtg",
    name: "Direct-to-garment",
    short: "DTG",
    description: "Full-colour digital print, no minimums. Best for photos and gradients.",
    placementPrice: {
      front: 900,
      back: 900,
      "left-chest": 500,
      "right-chest": 500,
      "left-sleeve": 500,
      "right-sleeve": 500,
      "back-neck": 400,
      hood: 600,
      "left-leg": 600,
      "right-leg": 600,
      "left-leg-back": 600,
      "right-leg-back": 600,
      custom: 900,
    },
    setupFeePerPlacement: 0,
    minQuantity: 1,
  },
  {
    id: "screen",
    name: "Screen print",
    short: "Screen",
    description: "Classic, vivid and very durable. Best value from 12 pieces.",
    placementPrice: {
      front: 450,
      back: 450,
      "left-chest": 300,
      "right-chest": 300,
      "left-sleeve": 300,
      "right-sleeve": 300,
      "back-neck": 250,
      hood: 400,
      "left-leg": 400,
      "right-leg": 400,
      "left-leg-back": 400,
      "right-leg-back": 400,
      custom: 450,
    },
    setupFeePerPlacement: 3500,
    setupFeeLabel: "Screen setup",
    minQuantity: 12,
  },
  {
    id: "fabric-digital",
    name: "Digital fabric print",
    short: "Fabric print",
    description: "Your pattern repeated edge to edge, printed by the yard.",
    placementPrice: { "all-over": 0 },
    setupFeePerPlacement: 0,
    minQuantity: 1,
  },
];

/** Left / right are the wearer's left and right. */
export const PLACEMENTS: Placement[] = [
  { id: "front", name: "Front", maxSize: '12" × 14"', view: "front" },
  { id: "left-chest", name: "Left chest", maxSize: '4" × 4"', view: "front" },
  { id: "right-chest", name: "Right chest", maxSize: '4" × 4"', view: "front" },
  { id: "left-sleeve", name: "Left sleeve", maxSize: '3" × 12"', view: "front" },
  { id: "right-sleeve", name: "Right sleeve", maxSize: '3" × 12"', view: "front" },
  { id: "left-leg", name: "Left leg", maxSize: '3" × 10"', view: "front" },
  { id: "right-leg", name: "Right leg", maxSize: '3" × 10"', view: "front" },
  { id: "back", name: "Back", maxSize: '12" × 16"', view: "back" },
  { id: "back-neck", name: "Below the collar", maxSize: '3" × 3"', view: "back" },
  { id: "hood", name: "Hood", maxSize: '6" × 6"', view: "back" },
  { id: "left-leg-back", name: "Left leg, back", maxSize: '3" × 10"', view: "back" },
  { id: "right-leg-back", name: "Right leg, back", maxSize: '3" × 10"', view: "back" },
  { id: "custom", name: "Somewhere else", maxSize: '12" × 16"', view: "other", needsNote: true },
  { id: "all-over", name: "All-over repeat", maxSize: 'Repeat tile up to 58" wide', view: "front" },
];

const APPAREL_SIZES: Size[] = [
  { id: "XS", label: "XS", upcharge: 0 },
  { id: "S", label: "S", upcharge: 0 },
  { id: "M", label: "M", upcharge: 0 },
  { id: "L", label: "L", upcharge: 0 },
  { id: "XL", label: "XL", upcharge: 0 },
  { id: "2XL", label: "2XL", upcharge: 300 },
  { id: "3XL", label: "3XL", upcharge: 500 },
];

export const PRODUCTS: Product[] = [
  {
    id: "tee",
    name: "T-shirt",
    tagline: "The everyday essential",
    description: "Relaxed fit, ribbed crew neck, 180 gsm.",
    basePrice: 1400,
    unit: "piece",
    materials: ["organic-cotton", "cotton-blend"],
    placements: ["front", "left-chest", "right-chest", "left-sleeve", "right-sleeve", "back", "back-neck", "custom"],
    colors: ["linen", "black", "forest", "oat", "clay", "olive", "espresso"],
    sizes: APPAREL_SIZES,
  },
  {
    id: "hoodie",
    name: "Hoodie",
    tagline: "Heavyweight and cosy",
    description: "Kangaroo pocket, lined hood, ribbed cuffs.",
    basePrice: 3400,
    unit: "piece",
    materials: ["organic-cotton", "heavy-fleece", "cotton-blend"],
    placements: ["front", "left-chest", "right-chest", "left-sleeve", "right-sleeve", "back", "hood", "custom"],
    colors: ["linen", "black", "forest", "oat", "olive", "espresso"],
    sizes: APPAREL_SIZES,
  },
  {
    id: "crewneck",
    name: "Sweatshirt",
    tagline: "Clean crewneck classic",
    description: "Dropped shoulder, brushed inside.",
    basePrice: 2800,
    unit: "piece",
    materials: ["organic-cotton", "heavy-fleece", "cotton-blend"],
    placements: ["front", "left-chest", "right-chest", "left-sleeve", "right-sleeve", "back", "back-neck", "custom"],
    colors: ["linen", "black", "forest", "oat", "clay", "espresso"],
    sizes: APPAREL_SIZES,
  },
  {
    id: "joggers",
    name: "Joggers",
    tagline: "Track pants, made to match",
    description: "Tapered leg, side pockets, drawcord waist.",
    basePrice: 3000,
    unit: "piece",
    materials: ["organic-cotton", "heavy-fleece", "cotton-blend"],
    placements: ["left-leg", "right-leg", "left-leg-back", "right-leg-back", "custom"],
    colors: ["linen", "black", "forest", "oat", "olive", "espresso"],
    sizes: APPAREL_SIZES,
  },
  {
    id: "fabric",
    name: "Printed fabric",
    tagline: "Your pattern, by the yard",
    description: "58\" wide, printed edge to edge. Sold per yard.",
    basePrice: 2200,
    unit: "yard",
    materials: ["cotton-canvas", "poly-twill"],
    placements: ["all-over"],
    colors: ["natural"],
    sizes: [{ id: "yard", label: "Yards", upcharge: 0 }],
  },
];

/**
 * Volume discount on garments and prints (not on setup fees).
 * Ordered from the largest threshold down.
 */
export const VOLUME_TIERS = [
  { min: 100, discount: 0.25 },
  { min: 50, discount: 0.2 },
  { min: 25, discount: 0.15 },
  { min: 12, discount: 0.1 },
] as const;

export const MAX_QUANTITY_PER_ITEM = 2000;

// ---------- lookups ----------

export const getProduct = (id: string) => PRODUCTS.find((p) => p.id === id);
export const getMaterial = (id: string) => MATERIALS.find((m) => m.id === id);
export const getMethod = (id: string) => METHODS.find((m) => m.id === id);
export const getPlacement = (id: string) => PLACEMENTS.find((p) => p.id === id);
export const getColor = (id: string) => COLORS.find((c) => c.id === id);

/** Methods available for a product + material, in catalog order. */
export function methodsFor(product: Product, materialId: string): Method[] {
  const material = getMaterial(materialId);
  if (!material || !product.materials.includes(material.id)) return [];
  return METHODS.filter((m) => material.methods.includes(m.id));
}

/** Placements a method can print on for this product. */
export function placementsFor(product: Product, methodId: string): Placement[] {
  const method = getMethod(methodId);
  if (!method) return [];
  return PLACEMENTS.filter(
    (p) => product.placements.includes(p.id) && method.placementPrice[p.id] !== undefined,
  );
}

export function volumeDiscountFor(quantity: number): number {
  return VOLUME_TIERS.find((t) => quantity >= t.min)?.discount ?? 0;
}

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}
