import { useEffect } from "react";

const GLASS = ".glass, .glass-accent, .btn-primary, .btn-quiet";

/**
 * Feeds the pointer position into glass buttons (--mx / --my) so their
 * ::before specular highlight follows the cursor. One delegated listener
 * for the whole app; fine pointers only.
 */
export function useGlassSpecular() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let last: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(GLASS) ?? null;
      if (!el) {
        last = null;
        return;
      }
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
      last = el;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      last?.style.removeProperty("--mx");
    };
  }, []);
}
