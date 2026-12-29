import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { CategoryId, DietaryTag, View } from "../types";

function viewFromHash(hash = window.location.hash): View {
  if (hash.startsWith("#/admin")) return "admin";
  if (hash.startsWith("#/orders")) return "orders";
  return "store";
}

const HASH: Record<View, string> = { store: "#/", admin: "#/admin", orders: "#/orders" };

export interface Toast {
  id: number;
  message: string;
}

interface UIApi {
  view: View;
  /** Switch view, optionally scrolling to an in-page anchor once it renders. */
  go(view: View, anchor?: string): void;
  pendingAnchor: string | null;
  consumeAnchor(): string | null;

  cartOpen: boolean;
  setCartOpen(open: boolean): void;
  loginOpen: boolean;
  setLoginOpen(open: boolean): void;
  detailId: string | null;
  openDetail(id: string | null): void;

  category: CategoryId | "all";
  setCategory(c: CategoryId | "all"): void;
  dietary: DietaryTag[];
  toggleDietary(tag: DietaryTag): void;
  setDietary(tags: DietaryTag[]): void;

  toasts: Toast[];
  notify(message: string): void;
  dismissToast(id: number): void;
}

const UIContext = createContext<UIApi | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<View>(() => viewFromHash());
  const [pendingAnchor, setPendingAnchor] = useState<string | null>(null);
  const anchorRef = useRef<string | null>(null);

  const [cartOpen, setCartOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);

  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [dietary, setDietary] = useState<DietaryTag[]>([]);

  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastSeq = useRef(0);

  useEffect(() => {
    const onHash = () => setView(viewFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const go = useCallback((next: View, anchor?: string) => {
    anchorRef.current = anchor ?? null;
    setPendingAnchor(anchor ?? null);
    if (window.location.hash !== HASH[next]) window.location.hash = HASH[next];
    setView(next);
  }, []);

  const consumeAnchor = useCallback(() => {
    const a = anchorRef.current;
    anchorRef.current = null;
    setPendingAnchor(null);
    return a;
  }, []);

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const notify = useCallback(
    (message: string) => {
      const id = ++toastSeq.current;
      setToasts((t) => [...t.slice(-2), { id, message }]);
      window.setTimeout(() => dismissToast(id), 3600);
    },
    [dismissToast],
  );

  const toggleDietary = useCallback(
    (tag: DietaryTag) => setDietary((d) => (d.includes(tag) ? d.filter((t) => t !== tag) : [...d, tag])),
    [],
  );

  const value = useMemo<UIApi>(
    () => ({
      view,
      go,
      pendingAnchor,
      consumeAnchor,
      cartOpen,
      setCartOpen,
      loginOpen,
      setLoginOpen,
      detailId,
      openDetail: setDetailId,
      category,
      setCategory,
      dietary,
      toggleDietary,
      setDietary,
      toasts,
      notify,
      dismissToast,
    }),
    [view, go, pendingAnchor, consumeAnchor, cartOpen, loginOpen, detailId, category, dietary, toggleDietary, toasts, notify, dismissToast],
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside <UIProvider>");
  return ctx;
}
