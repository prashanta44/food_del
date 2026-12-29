import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFinePointerMotion } from "../../lib/media";

/**
 * Lerped follower (dot + ring) for desktop pointers.
 *
 * Opt-in by zone: only elements inside [data-cursor-zone] hide the native
 * cursor. Inside a zone, the closest [data-cursor] decides the mode:
 *   data-cursor="view" | "add"   → ring grows into a labelled blob
 *   data-cursor="link"           → ring contracts
 *   data-cursor="hide"           → follower hides, native cursor returns
 * Native form controls and dialogs always hide the follower.
 */

type Mode = "hidden" | "default" | "link" | "view" | "add";

const HIDE_SELECTOR = 'input, textarea, select, [role="dialog"], [data-cursor="hide"]';
const INTERACTIVE = 'a, button, [role="button"], [role="switch"], [role="tab"], label';

function resolve(el: Element | null): { mode: Mode; label: string } {
  if (!el || !el.closest("[data-cursor-zone]") || el.closest(HIDE_SELECTOR)) return { mode: "hidden", label: "" };
  const tagged = el.closest<HTMLElement>("[data-cursor]");
  if (tagged) {
    const m = tagged.dataset.cursor as Mode;
    const label = tagged.dataset.cursorLabel ?? (m === "add" ? "Add" : m === "view" ? "View" : "");
    if (m === "view" || m === "add" || m === "link") return { mode: m, label };
  }
  if (el.closest(INTERACTIVE)) return { mode: "link", label: "" };
  return { mode: "default", label: "" };
}

export function CustomCursor() {
  const enabled = useFinePointerMotion();

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("has-custom-cursor");
    return () => document.documentElement.classList.remove("has-custom-cursor");
  }, [enabled]);

  return enabled ? createPortal(<Follower />, document.body) : null;
}

function Follower() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<{ mode: Mode; label: string }>({ mode: "hidden", label: "" });
  const [pressed, setPressed] = useState(false);
  const stateKey = useRef("hidden|");

  useEffect(() => {
    const target = { x: -100, y: -100 };
    const dot = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };
    let raf = 0;
    let lastEl: Element | null = null;

    const apply = (next: { mode: Mode; label: string }) => {
      const key = `${next.mode}|${next.label}`;
      if (key !== stateKey.current) {
        stateKey.current = key;
        setState(next);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (stateKey.current.startsWith("hidden")) {
        // Snap on first appearance so the ring doesn't sweep in from a corner.
        dot.x = ring.x = e.clientX;
        dot.y = ring.y = e.clientY;
      }
      lastEl = e.target as Element;
      apply(resolve(lastEl));
    };

    // DOM under a stationary pointer can change (modal opens, card re-renders).
    const onRecheck = () => {
      const el = document.elementFromPoint(target.x, target.y);
      if (el) apply(resolve(el));
    };

    const onLeave = () => apply({ mode: "hidden", label: "" });
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    const tick = () => {
      dot.x += (target.x - dot.x) * 0.42;
      dot.y += (target.y - dot.y) * 0.42;
      ring.x += (target.x - ring.x) * 0.16;
      ring.y += (target.y - ring.y) * 0.16;
      if (dotRef.current) dotRef.current.style.transform = `translate3d(${dot.x}px, ${dot.y}px, 0)`;
      if (ringRef.current) ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const interval = window.setInterval(onRecheck, 400);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("scroll", onRecheck, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(interval);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onRecheck);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  const { mode, label } = state;
  const hidden = mode === "hidden";
  const blob = mode === "view" || mode === "add";

  const ringScale = hidden ? 0.3 : mode === "link" ? 0.55 : blob ? 0 : 1;
  const blobScale = blob ? (pressed ? 0.9 : 1) : 0;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[90]" style={{ opacity: hidden ? 0 : 1, transition: "opacity 250ms var(--ease-out-soft)" }}>
      <div ref={ringRef} className="absolute left-0 top-0 will-change-transform">
        <div
          className="absolute -left-[18px] -top-[18px] h-9 w-9 rounded-full border border-ink/60"
          style={{ transform: `scale(${pressed && !blob ? ringScale * 0.85 : ringScale})`, transition: "transform 450ms var(--ease-out-soft)" }}
        />
        <div
          className="absolute -left-8 -top-8 grid h-16 w-16 place-items-center rounded-full bg-accent text-cream shadow-lift"
          style={{ transform: `scale(${blobScale})`, transition: "transform 500ms var(--ease-out-soft)" }}
        >
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">{label}</span>
        </div>
      </div>
      <div ref={dotRef} className="absolute left-0 top-0 will-change-transform">
        <div
          className="absolute -left-[3px] -top-[3px] h-1.5 w-1.5 rounded-full bg-ink"
          style={{ transform: `scale(${blob || hidden ? 0 : 1})`, transition: "transform 300ms var(--ease-out-soft)" }}
        />
      </div>
    </div>
  );
}
