import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useMemo, useRef } from "react";
import { CATEGORIES, DIETARY } from "../../data/seed";
import { plural } from "../../lib/format";
import { ease, spring } from "../../lib/motion";
import { useStore } from "../../store/store";
import { useUI } from "../../store/ui";
import type { CategoryId } from "../../types";
import { CheckIcon } from "../ui/Icons";
import { Reveal } from "../ui/Reveal";
import { DishCard } from "./DishCard";

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen"];
const dishWord = (n: number) => `${WORDS[n] ?? n} ${n === 1 ? "dish" : "dishes"}`;

export function MenuSection() {
  const { state } = useStore();
  const ui = useUI();
  const sectionRef = useRef<HTMLElement>(null);

  const groups = useMemo(() => {
    const filtered = state.menu.filter(
      (m) => (ui.category === "all" || m.category === ui.category) && ui.dietary.every((t) => m.tags.includes(t)),
    );
    return CATEGORIES.map((c) => ({ ...c, items: filtered.filter((m) => m.category === c.id) })).filter((g) => g.items.length > 0);
  }, [state.menu, ui.category, ui.dietary]);

  const count = groups.reduce((n, g) => n + g.items.length, 0);

  const pickCategory = (c: CategoryId | "all") => {
    ui.setCategory(c);
    const top = sectionRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="menu" ref={sectionRef} aria-labelledby="menu-title" className="scroll-mt-16 py-20 md:py-28">
      <div className="container-page">
        <Reveal>
          <div>
            <p className="eyebrow">Tonight's menu</p>
            <h2 id="menu-title" className="mt-4 text-[clamp(2.4rem,5vw,4.2rem)] font-light leading-[1.02]">
              {dishWord(state.menu.length)}, <em className="text-accent">one fire.</em>
            </h2>
          </div>
        </Reveal>
      </div>

      {/* Sticky filter bar */}
      <div className="sticky top-[72px] z-30 mt-8 border-y border-line/80 bg-paper/80 backdrop-blur-md">
        <div className="container-page flex items-center gap-4 overflow-x-auto py-3 [scrollbar-width:none]">
          <LayoutGroup id="category-pills">
            <div role="group" aria-label="Filter by category" className="glass flex shrink-0 items-center gap-0.5 rounded-full p-1">
              {[{ id: "all" as const, label: "All" }, ...CATEGORIES].map((c) => {
                const active = ui.category === c.id;
                return (
                  <button key={c.id} type="button" aria-pressed={active} onClick={() => pickCategory(c.id)} className={`chip ${active ? "!text-cream" : ""}`}>
                    {active && <motion.span layoutId="category-pill" transition={spring.pill} className="absolute inset-0 rounded-full bg-ink shadow-card" />}
                    <span className="relative">{c.label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          <span aria-hidden className="h-6 w-px shrink-0 bg-line" />

          <div role="group" aria-label="Dietary filters" className="flex shrink-0 items-center gap-1.5">
            {DIETARY.map((d) => {
              const on = ui.dietary.includes(d.id);
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => ui.toggleDietary(d.id)}
                  className={`chip glass !py-1.5 ${on ? "!border-accent/60 !bg-accent-soft !text-accent-deep" : ""}`}
                >
                  <motion.span initial={false} animate={{ width: on ? 14 : 0, opacity: on ? 1 : 0 }} transition={{ duration: 0.3, ease: ease.out }} className="inline-flex overflow-hidden">
                    <CheckIcon width={14} height={14} />
                  </motion.span>
                  {d.short}
                </button>
              );
            })}
          </div>

          <span className="ml-auto hidden shrink-0 text-[13px] text-ink-faint tnum sm:inline" aria-live="polite">
            {plural(count, "dish")}
          </span>
        </div>
      </div>

      <div className="container-page mt-12" data-cursor-zone>
        <AnimatePresence mode="popLayout" initial={false}>
          {groups.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mx-auto max-w-md py-20 text-center"
            >
              <p className="font-display text-3xl font-light">Nothing matches — yet.</p>
              <p className="mt-3 text-ink-soft">Try fewer filters. The menu changes with what our growers bring in.</p>
              <button
                type="button"
                className="btn btn-quiet mt-6"
                onClick={() => {
                  ui.setDietary([]);
                  ui.setCategory("all");
                }}
              >
                Clear filters
              </button>
            </motion.div>
          ) : (
            groups.map((g) => (
              <motion.section
                key={g.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: ease.out }}
                aria-labelledby={`cat-${g.id}`}
                className="mb-16 last:mb-0"
              >
                <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-line pb-3">
                  <h3 id={`cat-${g.id}`} className="text-[28px] font-normal">
                    {g.label}
                  </h3>
                  <p className="hidden text-sm italic text-ink-faint sm:block">{g.blurb}</p>
                </div>
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {g.items.map((item, i) => (
                      <motion.li
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 24, scale: 0.98 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, amount: 0.15 }}
                        exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.25 } }}
                        transition={{ duration: 0.65, ease: ease.out, delay: i * 0.05 }}
                      >
                        <DishCard item={item} />
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </motion.section>
            ))
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
