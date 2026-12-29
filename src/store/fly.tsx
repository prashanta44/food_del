import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { DishArt } from "../components/ui/DishArt";
import { ease } from "../lib/motion";
import type { DishImage } from "../types";

interface Flight {
  id: number;
  from: DOMRect;
  to: DOMRect;
  image: DishImage;
}

interface FlyApi {
  /** Register the bag button so flights know where to land. */
  registerTarget(el: HTMLElement | null): void;
  /** Launch a thumbnail from `fromEl` toward the bag. */
  fly(fromEl: Element | null, image: DishImage): void;
  /** Increments every time something lands — the bag button keys a bump on it. */
  landings: number;
}

const FlyContext = createContext<FlyApi | null>(null);

const SIZE = 56;

export function FlyProvider({ children }: { children: ReactNode }) {
  const targetRef = useRef<HTMLElement | null>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [landings, setLandings] = useState(0);
  const seq = useRef(0);
  const reduced = useReducedMotion();

  const registerTarget = useCallback((el: HTMLElement | null) => {
    targetRef.current = el;
  }, []);

  const fly = useCallback(
    (fromEl: Element | null, image: DishImage) => {
      const target = targetRef.current;
      if (reduced || !fromEl || !target) {
        setLandings((n) => n + 1);
        return;
      }
      const flight: Flight = {
        id: ++seq.current,
        from: fromEl.getBoundingClientRect(),
        to: target.getBoundingClientRect(),
        image,
      };
      setFlights((f) => [...f, flight]);
    },
    [reduced],
  );

  const land = useCallback((id: number) => {
    setFlights((f) => f.filter((x) => x.id !== id));
    setLandings((n) => n + 1);
  }, []);

  const value = useMemo(() => ({ registerTarget, fly, landings }), [registerTarget, fly, landings]);

  return (
    <FlyContext.Provider value={value}>
      {children}
      {createPortal(
        <div aria-hidden className="pointer-events-none fixed inset-0 z-[70]">
          <AnimatePresence>
            {flights.map((f) => {
              const x0 = f.from.left + f.from.width / 2 - SIZE / 2;
              const y0 = f.from.top + f.from.height / 2 - SIZE / 2;
              const x1 = f.to.left + f.to.width / 2 - SIZE / 2;
              const y1 = f.to.top + f.to.height / 2 - SIZE / 2;
              const lift = Math.min(y0, y1) - 120;
              return (
                <motion.div
                  key={f.id}
                  className="absolute left-0 top-0 overflow-hidden rounded-full shadow-lift ring-2 ring-cream"
                  style={{ width: SIZE, height: SIZE }}
                  initial={{ x: x0, y: y0, scale: 1.25, opacity: 0 }}
                  animate={{
                    x: [x0, (x0 + x1) / 2, x1],
                    y: [y0, lift, y1],
                    scale: [1.25, 0.9, 0.35],
                    opacity: [0, 1, 0.9],
                  }}
                  transition={{ duration: 0.85, ease: ease.inOut, times: [0, 0.45, 1] }}
                  onAnimationComplete={() => land(f.id)}
                >
                  <DishArt image={f.image} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>,
        document.body,
      )}
    </FlyContext.Provider>
  );
}

export function useFly() {
  const ctx = useContext(FlyContext);
  if (!ctx) throw new Error("useFly must be used inside <FlyProvider>");
  return ctx;
}
