import type {
  CategoryId,
  DietaryTag,
  LineOptions,
  MenuItem,
  Order,
  OrderLine,
  OrderStatus,
  Session,
} from "../types";

/* ------------------------------------------------------------------ */
/* Brand                                                              */
/* ------------------------------------------------------------------ */

export const BRAND = {
  name: "Saanjh",
  /** "Dusk" in Hindi — the hour the tandoor is fired. */
  meaning: "dusk",
  descriptor: "Tandoor & dum kitchen",
  address: "7 Chimbai Lane, Bandra West",
  hours: "Tue – Sun · 6 – 11:30 PM",
  radius: "5 km",
  eta: "35–45 min",
} as const;

export const CATEGORIES: { id: CategoryId; label: string; blurb: string }[] = [
  { id: "tandoor", label: "From the Tandoor", blurb: "Clay oven, 480°C." },
  { id: "dum", label: "Dum & Curries", blurb: "Sealed, slow, patient." },
  { id: "coastal", label: "Coast & Regional", blurb: "Konkan to Malabar." },
  { id: "mithai", label: "Mithai", blurb: "Small, warm, rose-scented." },
];

export const DIETARY: { id: DietaryTag; label: string; short: string }[] = [
  { id: "veg", label: "Vegetarian", short: "Veg" },
  { id: "spicy", label: "Spicy", short: "Spicy" },
  { id: "gf", label: "Gluten-free", short: "GF" },
];

/** Prep story shown as a pinned strip: Marinate → Tandoor / Dum → Dispatch. */
export const PREP_STAGES = [
  { id: "marinate", n: "01", title: "Marinate", caption: "Hung curd, mustard oil, overnight", art: "marinade" as const, ambient: "sheen" as const },
  { id: "fire", n: "02", title: "Tandoor & dum", caption: "Live coal, sealed handi", art: "tandoor-oven" as const, ambient: "ember" as const },
  { id: "dispatch", n: "03", title: "Dispatch", caption: "Brass tiffin, still steaming", art: "tiffin" as const, ambient: "steam" as const },
];

/* ------------------------------------------------------------------ */
/* Commerce constants (all demo, prices in paise)                     */
/* ------------------------------------------------------------------ */

export const PROMO = { code: "SAANJH10", rate: 0.1, label: "10% off — demo code" } as const;
export const DELIVERY = { fee: 4900, freeOver: 120000 } as const;

export const DEMO_ADDRESSES = [
  "14 Carter Road, Flat 3B",
  "Pali Hill, Bungalow 22",
  "Hill Road, Sea Breeze Apts, 6th floor",
];

export const DEMO_USER: Session = { role: "user", name: "Demo User", email: "demo.user@saanjh.test" };
export const DEMO_ADMIN: Session = { role: "admin", name: "Demo Admin", email: "kitchen@saanjh.test" };
export const GUEST: Session = { role: "guest", name: "Guest" };

/* ------------------------------------------------------------------ */
/* Menu                                                               */
/* ------------------------------------------------------------------ */

const T0 = Date.UTC(2026, 0, 1);
const rs = (rupees: number) => rupees * 100;

export const SEED_MENU: MenuItem[] = [
  {
    id: "tandoori-murgh",
    name: "Tandoori Murgh",
    category: "tandoor",
    price: rs(540),
    note: "Charred, smoky, mustard-oil heat",
    description:
      "Half a country chicken, marinated twice — first in lime and Kashmiri chilli, then overnight in hung curd and mustard oil — and roasted against the tandoor wall.",
    ingredients: ["Country chicken", "Hung curd", "Kashmiri chilli", "Mustard oil", "Lime", "Chaat masala"],
    tags: ["spicy", "gf"],
    prepMinutes: 22,
    image: { kind: "preset", preset: "tandoori" },
    available: true,
    spiceAdjustable: true,
    featured: true,
    createdAt: T0,
  },
  {
    id: "malai-paneer-tikka",
    name: "Malai Paneer Tikka",
    category: "tandoor",
    price: rs(420),
    note: "Cream-marinated, kissed by coal",
    description:
      "Thick-cut fresh paneer in cream, cardamom, and cheese, skewered with peppers and onion and finished over open coals.",
    ingredients: ["Fresh paneer", "Cream", "Green cardamom", "Bell pepper", "Red onion"],
    tags: ["veg", "gf"],
    prepMinutes: 15,
    image: { kind: "preset", preset: "tikka" },
    available: true,
    spiceAdjustable: false,
    createdAt: T0 + 1,
  },
  {
    id: "garlic-naan",
    name: "Garlic Butter Naan",
    category: "tandoor",
    price: rs(90),
    note: "Blistered, brushed with garlic ghee",
    description: "Slapped onto the tandoor wall, pulled at the first blister, and brushed with garlic-coriander ghee.",
    ingredients: ["Maida", "Curd", "Garlic", "Desi ghee", "Coriander"],
    tags: ["veg"],
    prepMinutes: 6,
    image: { kind: "preset", preset: "naan" },
    available: true,
    spiceAdjustable: false,
    createdAt: T0 + 2,
  },
  {
    id: "gosht-dum-biryani",
    name: "Lucknowi Gosht Dum Biryani",
    category: "dum",
    price: rs(620),
    note: "Sealed handi, saffron, slow lamb",
    description:
      "Aged basmati layered over spiced lamb, sealed with dough and cooked on dum for ninety minutes. The seal is broken at your door — well, nearly.",
    ingredients: ["Aged basmati", "Lamb shoulder", "Saffron", "Kewra", "Birista", "Mint"],
    tags: ["gf"],
    prepMinutes: 25,
    image: { kind: "preset", preset: "biryani" },
    available: true,
    spiceAdjustable: true,
    featured: true,
    createdAt: T0 + 3,
  },
  {
    id: "dal-bukhara",
    name: "Dal Bukhara",
    category: "dum",
    price: rs(380),
    note: "Black lentils, overnight on coals",
    description: "Whole urad simmered for eighteen hours over dying coals, finished with white butter and cream.",
    ingredients: ["Whole urad", "Tomato", "White butter", "Cream", "Ginger"],
    tags: ["veg", "gf"],
    prepMinutes: 10,
    image: { kind: "preset", preset: "dal" },
    available: true,
    spiceAdjustable: false,
    createdAt: T0 + 4,
  },
  {
    id: "murgh-makhani",
    name: "Murgh Makhani",
    category: "dum",
    price: rs(480),
    note: "Smoked tomato, butter, fenugreek",
    description: "Tandoor-roasted chicken folded into a smoked tomato and butter gravy, finished with kasuri methi.",
    ingredients: ["Tandoori chicken", "Tomato", "Butter", "Cashew", "Kasuri methi"],
    tags: ["gf"],
    prepMinutes: 14,
    image: { kind: "preset", preset: "makhani" },
    available: true,
    spiceAdjustable: true,
    createdAt: T0 + 5,
  },
  {
    id: "malabar-meen-curry",
    name: "Malabar Meen Curry",
    category: "coastal",
    price: rs(560),
    note: "Kokum, coconut, line-caught kingfish",
    description:
      "Kingfish steaks simmered in a clay chatti with coconut milk, kokum, and fresh curry leaves. Gone when the catch is gone.",
    ingredients: ["Kingfish", "Coconut milk", "Kokum", "Curry leaves", "Shallots"],
    tags: ["spicy", "gf"],
    prepMinutes: 18,
    image: { kind: "preset", preset: "meen" },
    available: false,
    spiceAdjustable: true,
    createdAt: T0 + 6,
  },
  {
    id: "ghee-roast-dosa",
    name: "Ghee Roast Dosa",
    category: "coastal",
    price: rs(260),
    note: "Paper-crisp, podi, coconut chutney",
    description: "A long, paper-thin dosa roasted in ghee and dusted with gunpowder podi, with coconut chutney and sambar.",
    ingredients: ["Rice & urad batter", "Desi ghee", "Gunpowder podi", "Coconut", "Sambar"],
    tags: ["veg", "gf"],
    prepMinutes: 9,
    image: { kind: "preset", preset: "dosa" },
    available: true,
    spiceAdjustable: false,
    featured: true,
    createdAt: T0 + 7,
  },
  {
    id: "saanjh-thali",
    name: "Saanjh Thali",
    category: "coastal",
    price: rs(690),
    note: "Six katoris, changes nightly",
    description: "Tonight's dal, two sabzis, raita, pickle, and a sweet around jeera rice, two phulkas, and papad.",
    ingredients: ["Dal", "Seasonal sabzi", "Raita", "Jeera rice", "Phulka", "Papad"],
    tags: ["veg"],
    prepMinutes: 16,
    image: { kind: "preset", preset: "thali" },
    available: true,
    spiceAdjustable: false,
    featured: true,
    createdAt: T0 + 8,
  },
  {
    id: "gulab-jamun-rabri",
    name: "Gulab Jamun, Rabri",
    category: "mithai",
    price: rs(220),
    note: "Warm, rose syrup, thick rabri",
    description: "Khoya dumplings fried slow until mahogany, soaked in rose-cardamom syrup and served over chilled rabri.",
    ingredients: ["Khoya", "Rose syrup", "Cardamom", "Rabri", "Pistachio"],
    tags: ["veg"],
    prepMinutes: 4,
    image: { kind: "preset", preset: "jamun" },
    available: true,
    spiceAdjustable: false,
    createdAt: T0 + 9,
  },
  {
    id: "pista-kulfi",
    name: "Pista Kulfi Falooda",
    category: "mithai",
    price: rs(240),
    note: "Slow-reduced milk, rose, sabja",
    description: "Milk reduced for hours with pistachio and saffron, set in matkas, served with falooda, rose syrup, and sabja.",
    ingredients: ["Full-cream milk", "Pistachio", "Saffron", "Falooda", "Sabja seeds"],
    tags: ["veg", "gf"],
    prepMinutes: 3,
    image: { kind: "preset", preset: "kulfi" },
    available: true,
    spiceAdjustable: false,
    createdAt: T0 + 10,
  },
];

/* ------------------------------------------------------------------ */
/* Sample orders (timestamps relative to "now" when seeded)           */
/* ------------------------------------------------------------------ */

const MIN = 60_000;
const PIPELINE: OrderStatus[] = ["received", "preparing", "out", "delivered"];

function opts(partial: Partial<LineOptions> = {}): LineOptions {
  return { cutlery: false, note: "", ...partial };
}

function line(menu: MenuItem[], itemId: string, qty: number, options = opts()): OrderLine | null {
  const item = menu.find((m) => m.id === itemId);
  if (!item) return null;
  return { itemId, name: item.name, unitPrice: item.price, qty, options };
}

function historyFor(status: OrderStatus, createdAt: number) {
  if (status === "cancelled") {
    return [
      { status: "received" as const, at: createdAt },
      { status: "cancelled" as const, at: createdAt + 6 * MIN },
    ];
  }
  const steps = PIPELINE.slice(0, PIPELINE.indexOf(status) + 1);
  return steps.map((s, i) => ({ status: s, at: createdAt + i * 9 * MIN }));
}

interface SampleSpec {
  seq: number;
  agoMin: number;
  status: OrderStatus;
  customer: string;
  slot: string;
  address: string;
  notes: string;
  lines: [string, number, Partial<LineOptions>?][];
}

const SAMPLE_SPECS: SampleSpec[] = [
  {
    seq: 1041,
    agoMin: 3,
    status: "received",
    customer: "Aarav M. · Demo guest",
    slot: "As soon as possible",
    address: "14 Carter Road, Flat 3B",
    notes: "Watchman at gate — please call.",
    lines: [
      ["gosht-dum-biryani", 1, { spice: "medium" }],
      ["garlic-naan", 2],
      ["gulab-jamun-rabri", 2, { cutlery: true }],
    ],
  },
  {
    seq: 1040,
    agoMin: 14,
    status: "preparing",
    customer: "Meher & Kabir · Demo guest",
    slot: "As soon as possible",
    address: "Pali Hill, Bungalow 22",
    notes: "",
    lines: [
      ["tandoori-murgh", 1, { spice: "hot" }],
      ["dal-bukhara", 1],
      ["garlic-naan", 3],
    ],
  },
  {
    seq: 1039,
    agoMin: 31,
    status: "out",
    customer: "R. Iyer · Demo guest",
    slot: "Today · 8:00 – 8:30 PM",
    address: "Hill Road, Sea Breeze Apts, 6th floor",
    notes: "Leave with security.",
    lines: [
      ["ghee-roast-dosa", 2],
      ["pista-kulfi", 1],
    ],
  },
  {
    seq: 1038,
    agoMin: 75,
    status: "delivered",
    customer: "Studio Pali · Demo guest",
    slot: "Today · 7:00 – 7:30 PM",
    address: "31 Waroda Road",
    notes: "",
    lines: [
      ["saanjh-thali", 2],
      ["malai-paneer-tikka", 1],
    ],
  },
  {
    seq: 1037,
    agoMin: 96,
    status: "cancelled",
    customer: "L. D'Souza · Demo guest",
    slot: "Today · 6:30 – 7:00 PM",
    address: "5 Chapel Road",
    notes: "Customer called to cancel.",
    lines: [["malabar-meen-curry", 1, { spice: "hot" }]],
  },
];

export function computeOrderTotals(lines: OrderLine[], promoApplied: boolean) {
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);
  const discount = promoApplied ? Math.round((subtotal * PROMO.rate) / 100) * 100 : 0;
  const deliveryFee = subtotal === 0 || subtotal - discount >= DELIVERY.freeOver ? 0 : DELIVERY.fee;
  return { subtotal, discount, deliveryFee, total: subtotal - discount + deliveryFee };
}

export const ORDER_PREFIX = "SJ-";

export function createSampleOrders(menu: MenuItem[], now = Date.now()): Order[] {
  return SAMPLE_SPECS.map((spec) => {
    const createdAt = now - spec.agoMin * MIN;
    const lines = spec.lines
      .map(([id, qty, o]) => line(menu, id, qty, opts(o)))
      .filter((l): l is OrderLine => l !== null);
    return {
      id: `${ORDER_PREFIX}${spec.seq}`,
      createdAt,
      customer: { label: spec.customer },
      lines,
      ...computeOrderTotals(lines, false),
      slot: spec.slot,
      address: spec.address,
      notes: spec.notes,
      status: spec.status,
      history: historyFor(spec.status, createdAt),
      demo: true,
    };
  });
}

/** Lines used by the admin "Simulate incoming order" action. */
export const SIMULATED_BASKETS: [string, number][][] = [
  [["gosht-dum-biryani", 1], ["garlic-naan", 2]],
  [["murgh-makhani", 1], ["dal-bukhara", 1], ["garlic-naan", 3]],
  [["saanjh-thali", 1], ["gulab-jamun-rabri", 1]],
  [["malai-paneer-tikka", 2], ["ghee-roast-dosa", 1]],
];

export const SIMULATED_NAMES = ["Priya K.", "Ishaan W.", "Naina & Co.", "Bandstand Studio", "M. Fernandes", "Zoya R."];

export const FIRST_ORDER_SEQ = 1042;
