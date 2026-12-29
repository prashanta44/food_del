import { AnimatePresence, motion, useAnimate } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { BRAND, DIETARY } from "../../data/seed";
import { ease } from "../../lib/motion";
import { useFly } from "../../store/fly";
import { useStore } from "../../store/store";
import { useUI } from "../../store/ui";
import type { DietaryTag, Role } from "../../types";
import { BagIcon, BrandMark, ChevronIcon, ShieldIcon, UserIcon } from "../ui/Icons";
import { ThemeToggle } from "../ui/ThemeToggle";

const ROLE_LABEL: Record<Role, string> = { guest: "Guest", user: "User", admin: "Admin" };

export function Header() {
  const { state, cartCount } = useStore();
  const ui = useUI();
  const [scrolled, setScrolled] = useState(false);
  const { session } = state;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const anchors = [
    { label: "Menu", anchor: "menu" },
    { label: "Kitchen", anchor: "kitchen" },
    { label: "Delivery", anchor: "delivery" },
  ];

  return (
    <header
      data-cursor-zone
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-500 ease-out-soft ${
        scrolled || ui.view !== "store" ? "bg-paper/80 shadow-[0_1px_0_var(--color-line)] backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="container-page flex h-[72px] items-center gap-4">
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            ui.go("store");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex items-center gap-2.5"
          aria-label={`${BRAND.name} — home`}
        >
          <BrandMark />
          <span className="font-display text-[21px] font-medium tracking-[-0.02em]">
            Saanjh<span className="text-accent">.</span>
          </span>
        </a>

        <nav aria-label="Primary" className="ml-6 hidden items-center gap-7 text-[14px] text-ink-soft md:flex">
          {anchors.map((a) => (
            <a
              key={a.anchor}
              href={`#${a.anchor}`}
              className="ink-link hover:text-ink"
              onClick={(e) => {
                e.preventDefault();
                ui.go("store", a.anchor);
              }}
            >
              {a.label}
            </a>
          ))}
          {session.role !== "guest" && (
            <a
              href="#/orders"
              className="ink-link hover:text-ink"
              aria-current={ui.view === "orders" ? "page" : undefined}
              onClick={(e) => {
                e.preventDefault();
                ui.go("orders");
              }}
            >
              My orders
            </a>
          )}
          <DietaryJump />
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          {session.role === "admin" && (
            <button
              type="button"
              onClick={() => ui.go(ui.view === "admin" ? "store" : "admin")}
              className="btn btn-quiet btn-sm hidden sm:inline-flex"
            >
              {ui.view === "admin" ? "View storefront" : "Kitchen workspace"}
            </button>
          )}
          <button
            type="button"
            onClick={() => ui.setLoginOpen(true)}
            className="glass group flex h-10 items-center gap-2 rounded-full py-1 pl-1 pr-3 text-[13px]"
            aria-label={`Demo account: ${ROLE_LABEL[session.role]}. Open demo login`}
            aria-haspopup="dialog"
          >
            <span
              className={`grid h-7 w-7 place-items-center rounded-full ${
                session.role === "admin" ? "bg-ink text-cream" : session.role === "user" ? "bg-accent text-cream" : "bg-stone text-ink-soft"
              }`}
            >
              {session.role === "admin" ? <ShieldIcon width={15} height={15} /> : <UserIcon width={15} height={15} />}
            </span>
            <span className="font-medium">{session.role === "guest" ? "Sign in" : ROLE_LABEL[session.role]}</span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-faint sm:inline">Demo</span>
          </button>
          <ThemeToggle />
          <BagButton count={cartCount} onOpen={() => ui.setCartOpen(true)} />
        </div>
      </div>
    </header>
  );
}

function BagButton({ count, onOpen }: { count: number; onOpen: () => void }) {
  const { registerTarget, landings } = useFly();
  const [scope, animate] = useAnimate<HTMLButtonElement>();

  useEffect(() => {
    registerTarget(scope.current);
    return () => registerTarget(null);
  }, [registerTarget, scope]);

  useEffect(() => {
    if (landings > 0) animate(scope.current, { scale: [1, 1.16, 0.96, 1] }, { duration: 0.6, ease: ease.out });
  }, [landings, animate, scope]);

  return (
    <button
      ref={scope}
      type="button"
      onClick={onOpen}
      className="glass-accent relative flex h-10 items-center gap-2 rounded-full pl-3 pr-3.5"
      aria-label={`Open bag, ${count} ${count === 1 ? "item" : "items"}`}
      aria-haspopup="dialog"
    >
      <BagIcon width={18} height={18} />
      <span className="relative grid h-5 min-w-4 overflow-hidden text-[13px] font-semibold tnum" aria-hidden>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={count}
            className="col-start-1 row-start-1 grid place-items-center"
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            transition={{ duration: 0.35, ease: ease.out }}
          >
            {count}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}

/** "Dietary" disclosure: sets a dietary filter and jumps to the menu. */
function DietaryJump() {
  const ui = useUI();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        wrapRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pick = (tag: DietaryTag | null) => {
    ui.setDietary(tag ? [tag] : []);
    ui.setCategory("all");
    setOpen(false);
    ui.go("store", "menu");
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        className="ink-link flex items-center gap-1 hover:text-ink"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
      >
        Dietary
        <ChevronIcon width={14} height={14} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            id={menuId}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: ease.out }}
            className="absolute left-1/2 top-full mt-3 w-52 -translate-x-1/2 rounded-2xl border border-line bg-cream p-1.5 shadow-lift"
          >
            {DIETARY.map((d) => (
              <li key={d.id}>
                <button type="button" onClick={() => pick(d.id)} className="w-full rounded-xl px-3 py-2 text-left text-ink hover:bg-paper-2">
                  {d.label}
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={() => pick(null)} className="w-full rounded-xl px-3 py-2 text-left text-ink-faint hover:bg-paper-2">
                Show everything
              </button>
            </li>
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
