export type Role = "guest" | "user" | "admin";

export type CategoryId = "tandoor" | "dum" | "coastal" | "mithai";

export type DietaryTag = "veg" | "spicy" | "gf";

export type CategoryArt =
  | "tandoori"
  | "tikka"
  | "naan"
  | "biryani"
  | "dal"
  | "makhani"
  | "meen"
  | "dosa"
  | "thali"
  | "jamun"
  | "kulfi";

/** Dish presets plus the non-dish scenes used by the prep story. */
export type ArtPreset = CategoryArt | "marinade" | "tandoor-oven" | "tiffin";

/** A looping GIF or muted video layered over a dish's still poster. */
export interface MediaLoop {
  src: string;
  kind: "gif" | "video";
}

export type DishImage =
  | { kind: "preset"; preset: ArtPreset }
  | { kind: "url"; src: string }
  | { kind: "upload"; src: string; name?: string };

export interface MenuItem {
  id: string;
  name: string;
  category: CategoryId;
  /** Price in paise (₹1 = 100). */
  price: number;
  /** Four-to-six word tasting note shown on the menu card. */
  note: string;
  /** Full story, shown only in the dish drawer. */
  description: string;
  ingredients: string[];
  tags: DietaryTag[];
  prepMinutes: number;
  /** Still image / poster. Always shown first. */
  image: DishImage;
  /** Optional loop that fades in over the poster once in view. */
  loop?: MediaLoop;
  available: boolean;
  /** Offer a mild / medium / hot choice in the dish detail. */
  spiceAdjustable: boolean;
  featured?: boolean;
  createdAt: number;
}

export type SpiceLevel = "mild" | "medium" | "hot";

export interface LineOptions {
  spice?: SpiceLevel;
  cutlery: boolean;
  note: string;
}

export interface CartLine {
  lineId: string;
  itemId: string;
  qty: number;
  options: LineOptions;
}

export type OrderStatus = "received" | "preparing" | "out" | "delivered" | "cancelled";

export interface OrderLine {
  itemId: string;
  name: string;
  /** Unit price in paise at the time of ordering. */
  unitPrice: number;
  qty: number;
  options: LineOptions;
}

export interface Order {
  id: string;
  createdAt: number;
  customer: { label: string; email?: string };
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  slot: string;
  address: string;
  notes: string;
  promo?: string;
  status: OrderStatus;
  history: { status: OrderStatus; at: number }[];
  /** Every order in this prototype is a demo order. */
  demo: true;
}

export interface Session {
  role: Role;
  name: string;
  email?: string;
}

export type View = "store" | "admin" | "orders";

export type Theme = "day" | "night";
