import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal, flushSync } from "react-dom";
import type { Theme } from "../types";
import { ease } from "./motion";

const KEY = "saanjh/theme";
const META_COLOR: Record<Theme, string> = { day: "#F3ECDF", night: "#14110E" };
/** Glow colour of the fallback cover, per destination theme. */
const GLOW: Record<Theme, string> = { day: "rgb(217 144 43 / 0.45)", night: "rgb(224 176 90 / 0.4)" };
const COVER_MS = 760;
/** Fraction of COVER_MS at which the cover is fully opaque and the theme swaps. */
const SWAP_AT = 0.38;

/** Which transition the last toggle used — handy for testing both paths. */
export type ThemeTransitionMode = "view-transition" | "fallback" | "instant";

interface ThemeApi {
  theme: Theme;
  /** Toggle Day ⇄ Night. Pass the button so the reveal is anchored on it. */
  toggle(origin?: HTMLElement | null): ThemeTransitionMode;
}

const ThemeContext = createContext<ThemeApi | null>(null);

function readInitial(): Theme {
  // index.html sets data-theme before first paint to avoid a flash.
  return document.documentElement.dataset.theme === "night" ? "night" : "day";
}

function applyToDocument(theme: Theme) {
  const html = document.documentElement;
  html.dataset.theme = theme;
  html.style.colorScheme = theme === "night" ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", META_COLOR[theme]);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* private mode etc. */
  }
}

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface Flash {
  id: number;
  x: number;
  y: number;
  to: Theme;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readInitial);
  const [flash, setFlash] = useState<Flash | null>(null);
  const busy = useRef(false);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  const commit = useCallback((next: Theme) => {
    applyToDocument(next);
    // Synchronous so the View Transition snapshot captures the new DOM.
    flushSync(() => setTheme(next));
  }, []);

  const toggle = useCallback(
    (origin?: HTMLElement | null): ThemeTransitionMode => {
      const next: Theme = themeRef.current === "day" ? "night" : "day";
      const r = origin?.getBoundingClientRect();
      const x = r ? r.left + r.width / 2 : window.innerWidth - 48;
      const y = r ? r.top + r.height / 2 : 36;

      if (busy.current || prefersReducedMotion()) {
        commit(next);
        return "instant";
      }

      // 1) View Transitions API: iris reveal anchored on the toggle.
      if (typeof document.startViewTransition === "function") {
        busy.current = true;
        const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        const vt = document.startViewTransition(() => commit(next));
        vt.ready
          .then(() => {
            document.documentElement.animate(
              { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
              { duration: 760, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
            );
          })
          .catch(() => {
            /* transition skipped (tab hidden etc.) — theme is already applied */
          });
        vt.finished.finally(() => {
          busy.current = false;
        });
        return "view-transition";
      }

      // 2) Fallback: one full-screen cover in the destination colour, with a
      //    radial bloom centred on the toggle. Only its opacity animates (GPU);
      //    the theme swaps while the page is fully covered, so the expensive
      //    style recalculation never shows as a half-finished frame.
      busy.current = true;
      setFlash({ id: Date.now(), x, y, to: next });
      window.setTimeout(() => commit(next), COVER_MS * SWAP_AT);
      window.setTimeout(() => {
        busy.current = false;
      }, COVER_MS);
      return "fallback";
    },
    [commit],
  );

  const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
      {createPortal(
        <AnimatePresence>
          {flash && (
            <motion.div
              key={flash.id}
              aria-hidden
              data-theme-cover
              className="pointer-events-none fixed inset-0 z-[85]"
              style={{
                background: `radial-gradient(circle at ${flash.x}px ${flash.y}px, ${GLOW[flash.to]}, transparent 60%), ${META_COLOR[flash.to]}`,
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{ duration: COVER_MS / 1000, ease: ease.inOut, times: [0, SWAP_AT - 0.04, SWAP_AT + 0.08, 1] }}
              onAnimationComplete={() => setFlash(null)}
            />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
