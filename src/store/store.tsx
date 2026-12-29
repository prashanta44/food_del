import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import {
  computeOrderTotals,
  createSampleOrders,
  DEMO_ADDRESSES,
  FIRST_ORDER_SEQ,
  GUEST,
  ORDER_PREFIX,
  PROMO,
  SEED_MENU,
  SIMULATED_BASKETS,
  SIMULATED_NAMES,
} from "../data/seed";
import { buildSlots } from "../lib/slots";
import type { CartLine, LineOptions, MenuItem, Order, OrderLine, OrderStatus, Session } from "../types";

/* ------------------------------------------------------------------ */
/* State                                                              */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = "saanjh/demo-state";
/** Bumped when the stored shape changes; older saves are replaced by fresh seed data. */
const SCHEMA_VERSION = 2;

export interface StoreState {
  version: number;
  menu: MenuItem[];
  orders: Order[];
  cart: CartLine[];
  session: Session;
  orderSeq: number;
}

function seedState(session: Session = GUEST): StoreState {
  const menu = structuredClone(SEED_MENU);
  return {
    version: SCHEMA_VERSION,
    menu,
    orders: createSampleOrders(menu),
    cart: [],
    session,
    orderSeq: FIRST_ORDER_SEQ,
  };
}

function isValidState(value: unknown): value is StoreState {
  const v = value as StoreState | null;
  return (
    !!v &&
    v.version === SCHEMA_VERSION &&
    Array.isArray(v.menu) &&
    Array.isArray(v.orders) &&
    Array.isArray(v.cart) &&
    typeof v.orderSeq === "number" &&
    !!v.session?.role
  );
}

function loadState(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValidState(parsed)) return parsed;
    }
  } catch {
    /* fall through to seed */
  }
  return seedState();
}

/* ------------------------------------------------------------------ */
/* Reducer                                                            */
/* ------------------------------------------------------------------ */

type Action =
  | { type: "hydrate"; state: StoreState }
  | { type: "session/set"; session: Session }
  | { type: "cart/add"; itemId: string; qty: number; options: LineOptions }
  | { type: "cart/adjustItem"; itemId: string; delta: 1 | -1 }
  | { type: "cart/setQty"; lineId: string; qty: number }
  | { type: "cart/clear" }
  | { type: "order/add"; order: Order; clearCart: boolean }
  | { type: "order/status"; id: string; status: OrderStatus }
  | { type: "menu/upsert"; item: MenuItem }
  | { type: "menu/delete"; id: string }
  | { type: "menu/toggle"; id: string };

export function defaultOptions(item: Pick<MenuItem, "spiceAdjustable">): LineOptions {
  return { spice: item.spiceAdjustable ? "medium" : undefined, cutlery: false, note: "" };
}

const lineKey = (itemId: string, o: LineOptions) =>
  `${itemId}|${o.spice ?? ""}|${o.cutlery ? 1 : 0}|${o.note.trim().toLowerCase()}`;

function addLine(cart: CartLine[], itemId: string, qty: number, options: LineOptions): CartLine[] {
  const key = lineKey(itemId, options);
  const existing = cart.find((l) => l.lineId === key);
  if (existing) {
    return cart.map((l) => (l.lineId === key ? { ...l, qty: Math.min(l.qty + qty, 20) } : l));
  }
  return [...cart, { lineId: key, itemId, qty, options: { ...options, note: options.note.trim() } }];
}

function reducer(state: StoreState, action: Action): StoreState {
  switch (action.type) {
    case "hydrate":
      return action.state;

    case "session/set":
      return { ...state, session: action.session };

    case "cart/add":
      return { ...state, cart: addLine(state.cart, action.itemId, action.qty, action.options) };

    case "cart/adjustItem": {
      const item = state.menu.find((m) => m.id === action.itemId);
      if (!item) return state;
      if (action.delta === 1) {
        return { ...state, cart: addLine(state.cart, item.id, 1, defaultOptions(item)) };
      }
      // Decrement the most recently added line for this dish.
      const idx = state.cart.map((l) => l.itemId).lastIndexOf(item.id);
      if (idx === -1) return state;
      const target = state.cart[idx];
      const cart =
        target.qty <= 1
          ? state.cart.filter((_, i) => i !== idx)
          : state.cart.map((l, i) => (i === idx ? { ...l, qty: l.qty - 1 } : l));
      return { ...state, cart };
    }

    case "cart/setQty": {
      const cart =
        action.qty <= 0
          ? state.cart.filter((l) => l.lineId !== action.lineId)
          : state.cart.map((l) => (l.lineId === action.lineId ? { ...l, qty: Math.min(action.qty, 20) } : l));
      return { ...state, cart };
    }

    case "cart/clear":
      return { ...state, cart: [] };

    case "order/add":
      return {
        ...state,
        orders: [action.order, ...state.orders],
        cart: action.clearCart ? [] : state.cart,
        orderSeq: Math.max(state.orderSeq, Number(action.order.id.replace(/\D/g, "")) + 1),
      };

    case "order/status":
      return {
        ...state,
        orders: state.orders.map((o) =>
          o.id === action.id && o.status !== action.status
            ? { ...o, status: action.status, history: [...o.history, { status: action.status, at: Date.now() }] }
            : o,
        ),
      };

    case "menu/upsert": {
      const exists = state.menu.some((m) => m.id === action.item.id);
      return {
        ...state,
        menu: exists
          ? state.menu.map((m) => (m.id === action.item.id ? action.item : m))
          : [...state.menu, action.item],
      };
    }

    case "menu/delete":
      return {
        ...state,
        menu: state.menu.filter((m) => m.id !== action.id),
        cart: state.cart.filter((l) => l.itemId !== action.id),
      };

    case "menu/toggle":
      return {
        ...state,
        menu: state.menu.map((m) => (m.id === action.id ? { ...m, available: !m.available } : m)),
      };
  }
}

/* ------------------------------------------------------------------ */
/* Context                                                            */
/* ------------------------------------------------------------------ */

export interface CheckoutDetails {
  slot: string;
  address: string;
  notes: string;
  promoApplied: boolean;
}

export interface EnrichedLine extends CartLine {
  item: MenuItem;
}

interface StoreApi {
  state: StoreState;
  /** Cart lines joined with their current menu item (lines for deleted items are dropped). */
  cartLines: EnrichedLine[];
  cartCount: number;
  setSession(session: Session): void;
  addToCart(itemId: string, qty: number, options: LineOptions): void;
  adjustItem(itemId: string, delta: 1 | -1): void;
  setLineQty(lineId: string, qty: number): void;
  clearCart(): void;
  placeOrder(details: CheckoutDetails): Order | null;
  setOrderStatus(id: string, status: OrderStatus): void;
  simulateIncomingOrder(): Order | null;
  upsertItem(item: MenuItem): void;
  deleteItem(id: string): void;
  toggleAvailability(id: string): void;
  resetDemo(): void;
}

const StoreContext = createContext<StoreApi | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Persist every change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn("[demo] Could not persist state (storage full?)", err);
    }
  }, [state]);

  // Keep several tabs in sync: e.g. an admin tab and a customer tab.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        const next: unknown = JSON.parse(e.newValue);
        if (isValidState(next)) dispatch({ type: "hydrate", state: next });
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const nextOrderId = useCallback(() => {
    const seq = stateRef.current.orderSeq;
    // Bump the ref immediately so two rapid calls can't share an id.
    stateRef.current = { ...stateRef.current, orderSeq: seq + 1 };
    return `${ORDER_PREFIX}${seq}`;
  }, []);

  const placeOrder = useCallback(
    (details: CheckoutDetails): Order | null => {
      const { cart, menu, session } = stateRef.current;
      const lines: OrderLine[] = [];
      for (const l of cart) {
        const item = menu.find((m) => m.id === l.itemId);
        if (!item || !item.available) continue;
        lines.push({ itemId: item.id, name: item.name, unitPrice: item.price, qty: l.qty, options: l.options });
      }
      if (lines.length === 0) return null;
      const now = Date.now();
      const order: Order = {
        id: nextOrderId(),
        createdAt: now,
        customer: {
          label: session.role === "guest" ? "Guest checkout · Demo" : `${session.name} · Demo`,
          email: session.email,
        },
        lines,
        ...computeOrderTotals(lines, details.promoApplied),
        slot: details.slot,
        address: details.address,
        notes: details.notes.trim(),
        promo: details.promoApplied ? PROMO.code : undefined,
        status: "received",
        history: [{ status: "received", at: now }],
        demo: true,
      };
      dispatch({ type: "order/add", order, clearCart: true });
      return order;
    },
    [nextOrderId],
  );

  const simulateIncomingOrder = useCallback((): Order | null => {
    const { menu } = stateRef.current;
    const basket = SIMULATED_BASKETS[Math.floor(Math.random() * SIMULATED_BASKETS.length)];
    const lines: OrderLine[] = basket
      .map(([id, qty]) => menu.find((m) => m.id === id && m.available) && { id, qty })
      .filter((x): x is { id: string; qty: number } => !!x)
      .map(({ id, qty }) => {
        const item = menu.find((m) => m.id === id)!;
        return { itemId: id, name: item.name, unitPrice: item.price, qty, options: defaultOptions(item) };
      });
    // Fall back to any available dish if the seeded basket has been deleted or sold out.
    if (lines.length === 0) {
      const any = menu.find((m) => m.available);
      if (!any) return null;
      lines.push({ itemId: any.id, name: any.name, unitPrice: any.price, qty: 1, options: defaultOptions(any) });
    }
    const now = Date.now();
    const name = SIMULATED_NAMES[Math.floor(Math.random() * SIMULATED_NAMES.length)];
    const order: Order = {
      id: nextOrderId(),
      createdAt: now,
      customer: { label: `${name} · Demo guest` },
      lines,
      ...computeOrderTotals(lines, false),
      slot: buildSlots(now)[0].label,
      address: DEMO_ADDRESSES[Math.floor(Math.random() * DEMO_ADDRESSES.length)],
      notes: "",
      status: "received",
      history: [{ status: "received", at: now }],
      demo: true,
    };
    dispatch({ type: "order/add", order, clearCart: false });
    return order;
  }, [nextOrderId]);

  const actions = useMemo(
    () => ({
      setSession: (session: Session) => dispatch({ type: "session/set", session }),
      addToCart: (itemId: string, qty: number, options: LineOptions) =>
        dispatch({ type: "cart/add", itemId, qty, options }),
      adjustItem: (itemId: string, delta: 1 | -1) => dispatch({ type: "cart/adjustItem", itemId, delta }),
      setLineQty: (lineId: string, qty: number) => dispatch({ type: "cart/setQty", lineId, qty }),
      clearCart: () => dispatch({ type: "cart/clear" }),
      setOrderStatus: (id: string, status: OrderStatus) => dispatch({ type: "order/status", id, status }),
      upsertItem: (item: MenuItem) => dispatch({ type: "menu/upsert", item }),
      deleteItem: (id: string) => dispatch({ type: "menu/delete", id }),
      toggleAvailability: (id: string) => dispatch({ type: "menu/toggle", id }),
      resetDemo: () => dispatch({ type: "hydrate", state: seedState(stateRef.current.session) }),
      placeOrder,
      simulateIncomingOrder,
    }),
    [placeOrder, simulateIncomingOrder],
  );

  const cartLines = useMemo(
    () =>
      state.cart.flatMap((l) => {
        const item = state.menu.find((m) => m.id === l.itemId);
        return item ? [{ ...l, item }] : [];
      }),
    [state.cart, state.menu],
  );

  const value = useMemo<StoreApi>(
    () => ({
      state,
      cartLines,
      cartCount: cartLines.reduce((n, l) => n + l.qty, 0),
      ...actions,
    }),
    [state, cartLines, actions],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}

/** Total quantity of a dish across all its cart lines. */
export function useItemQty(itemId: string) {
  const { cartLines } = useStore();
  return cartLines.reduce((n, l) => (l.itemId === itemId ? n + l.qty : n), 0);
}
