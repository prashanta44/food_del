import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { BRAND } from "../../data/seed";
import { money } from "../../lib/format";
import { ease } from "../../lib/motion";
import { useFly } from "../../store/fly";
import { useStore } from "../../store/store";
import { useUI } from "../../store/ui";
import { ArrowIcon, PlusIcon } from "../ui/Icons";
import { Magnetic } from "../ui/Magnetic";
import { MediaSlot } from "../ui/MediaSlot";
import { TagPill } from "../ui/Tags";

const CYCLE_MS = 5600;

const LINES = [
  { text: "Smoke, ghee", className: "" },
  { text: "& slow dum.", className: "italic text-accent" },
];

export function Hero() {
  const { state, adjustItem } = useStore();
  const ui = useUI();
  const { fly } = useFly();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);

  // Scroll-linked: the plate drifts down and turns; the copy lifts away.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const plateY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const plateRotate = useTransform(scrollYProgress, [0, 1], [0, 38]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-14%"]);
  const glowScale = useTransform(scrollYProgress, [0, 1], [1, 1.25]);

  const showcase = useMemo(() => {
    const available = state.menu.filter((m) => m.available);
    const featured = available.filter((m) => m.featured);
    const pool = featured.length >= 2 ? featured : available;
    return pool.slice(0, 4);
  }, [state.menu]);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const current = showcase.length ? showcase[index % showcase.length] : undefined;
  const autoplay = !reduced && !paused && !hovering && showcase.length > 1;

  useEffect(() => {
    if (!autoplay) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % showcase.length), CYCLE_MS);
    return () => window.clearTimeout(t);
  }, [autoplay, index, showcase.length]);

  return (
    <section ref={ref} className="relative overflow-hidden pb-14 pt-[104px] md:pb-20 md:pt-[120px]" aria-labelledby="hero-title">
      {/* Ambient light: afternoon sun by day, a diya glow + vignette by night. */}
      <motion.div
        aria-hidden
        style={{ scale: glowScale }}
        className="pointer-events-none absolute -right-[10%] top-[-10%] h-[90%] w-[75%] rounded-full blur-3xl"
      >
        <div className="h-full w-full rounded-full" style={{ background: "radial-gradient(closest-side, var(--ambient-1), var(--ambient-2) 55%, transparent)" }} />
      </motion.div>
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(120% 90% at 70% 40%, transparent 55%, var(--vignette))" }} />

      <div className="container-page relative grid items-center gap-10 md:grid-cols-12 md:gap-6">
        <motion.div style={{ y: textY }} className="md:col-span-5">
          <motion.p className="eyebrow" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: ease.out }}>
            {BRAND.descriptor} · Bandra
          </motion.p>
          <h1 id="hero-title" className="mt-5 text-[clamp(3rem,7vw,6rem)] font-light leading-[0.98]">
            {LINES.map((l, i) => (
              <span key={l.text} className="block overflow-hidden pb-[0.1em]">
                <motion.span
                  className={`block ${l.className}`}
                  initial={{ y: "108%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1.15, ease: ease.out, delay: 0.12 + i * 0.12 }}
                >
                  {l.text}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: ease.out, delay: 0.5 }}>
            <p className="mt-6 max-w-sm text-[17px] text-ink-soft">One tandoor, one dum pot, lit at dusk.</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Magnetic>
                <a
                  href="#menu"
                  className="btn btn-primary px-7 py-4 text-[15px]"
                  onClick={(e) => {
                    e.preventDefault();
                    ui.go("store", "menu");
                  }}
                >
                  Explore menu <ArrowIcon width={17} height={17} />
                </a>
              </Magnetic>
              <span className="text-[13px] text-ink-faint tnum">
                {BRAND.eta} · {BRAND.radius} radius
              </span>
            </div>
          </motion.div>
        </motion.div>

        {current && (
          <div
            className="relative md:col-span-7"
            onPointerEnter={(e) => e.pointerType === "mouse" && setHovering(true)}
            onPointerLeave={() => setHovering(false)}
            onFocus={() => setHovering(true)}
            onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHovering(false)}
          >
            <div className="relative mx-auto aspect-square w-full max-w-[560px]">
              {/* Brass rim ring, counter-rotating slowly. */}
              <div aria-hidden className="absolute inset-0 rounded-full border border-accent/30 animate-slow-spin" style={{ background: "repeating-conic-gradient(from 0deg, transparent 0 7deg, color-mix(in oklab, var(--color-accent) 18%, transparent) 7deg 8deg)" }} />
              <motion.div
                ref={plateRef}
                style={{ y: plateY, rotate: plateRotate }}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.3, ease: ease.out, delay: 0.2 }}
                className="absolute inset-[6%] overflow-hidden rounded-full shadow-lift"
              >
                <AnimatePresence initial={false}>
                  <motion.div
                    key={current.id}
                    className="absolute inset-0"
                    initial={{ opacity: 0, scale: 1.08, rotate: -10 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 1.1, ease: ease.out }}
                  >
                    <MediaSlot poster={current.image} loop={current.loop} alt={`${current.name}, plated`} />
                  </motion.div>
                </AnimatePresence>
              </motion.div>

              {/* Caption + quick add */}
              <div data-cursor-zone className="absolute bottom-[2%] left-1/2 w-[min(92%,360px)] -translate-x-1/2">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.45, ease: ease.out }}
                    className="glass flex items-center gap-3 rounded-full py-2 pl-5 pr-2"
                  >
                    <button type="button" data-cursor="view" onClick={() => ui.openDetail(current.id)} className="min-w-0 flex-1 text-left">
                      <span className="block truncate font-display text-[17px] leading-tight">{current.name}</span>
                      <span className="block text-[13px] text-ink-soft tnum">{money(current.price)}</span>
                    </button>
                    <button
                      type="button"
                      data-cursor="add"
                      className="btn btn-primary h-11 shrink-0 px-4"
                      aria-label={`Add ${current.name} to bag`}
                      onClick={() => {
                        adjustItem(current.id, 1);
                        fly(plateRef.current, current.image);
                      }}
                    >
                      <PlusIcon width={16} height={16} /> Add
                    </button>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Showcase controls */}
            <div className="mt-6 flex items-center justify-center gap-3">
              <div role="group" aria-label="Featured dishes" className="flex items-center gap-2.5">
                {showcase.map((m, i) => {
                  const on = i === index % showcase.length;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={on}
                      aria-label={`Show ${m.name}`}
                      onClick={() => setIndex(i)}
                      className={`relative h-12 w-12 rounded-full p-[3px] transition-transform duration-500 ease-out-soft ${on ? "scale-110" : "opacity-70 hover:opacity-100"}`}
                    >
                      <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden>
                        <circle cx="24" cy="24" r="22.5" fill="none" stroke="var(--color-line)" strokeWidth="2" />
                        {on && (
                          <circle
                            key={`${m.id}-${index}`}
                            cx="24"
                            cy="24"
                            r="22.5"
                            fill="none"
                            stroke="var(--color-accent)"
                            strokeWidth="2"
                            pathLength={100}
                            strokeDasharray="100"
                            style={{
                              animation: `ring-fill ${CYCLE_MS}ms linear forwards`,
                              animationPlayState: autoplay ? "running" : "paused",
                            }}
                          />
                        )}
                      </svg>
                      <span className="block h-full w-full overflow-hidden rounded-full">
                        <MediaSlot poster={m.image} ambient={null} />
                      </span>
                    </button>
                  );
                })}
              </div>
              {!reduced && showcase.length > 1 && (
                <button type="button" className="glass ml-1 grid h-9 w-9 place-items-center rounded-full text-[11px]" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play dish showcase" : "Pause dish showcase"}>
                  {paused ? (
                    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M3 2l7 4-7 4z" fill="currentColor" /></svg>
                  ) : (
                    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M3 2h2v8H3zM7 2h2v8H7z" fill="currentColor" /></svg>
                  )}
                </button>
              )}
            </div>
            <div className="mt-3 flex justify-center gap-1.5">
              {current.tags.slice(0, 2).map((t) => (
                <TagPill key={t} tag={t} compact />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
