import { motion } from "motion/react";
import { useRef } from "react";
import { money } from "../../lib/format";
import { spring } from "../../lib/motion";
import { useFly } from "../../store/fly";
import { useItemQty, useStore } from "../../store/store";
import { useUI } from "../../store/ui";
import type { MenuItem } from "../../types";
import { PlusIcon } from "../ui/Icons";
import { MediaSlot } from "../ui/MediaSlot";
import { QuantityStepper } from "../ui/QuantityStepper";
import { TagPill } from "../ui/Tags";

/**
 * Compact card: name, price, ≤2 tags, a short tasting note.
 *
 * Hit targets are deliberately separate so "View" and "Add" never compete:
 *  - the art + title form one <button> (cursor: View) that opens the drawer;
 *  - the footer row holds the 44px Add / stepper control (cursor: Add) with
 *    its own padding, outside the View button entirely.
 */
export function DishCard({ item }: { item: MenuItem }) {
  const qty = useItemQty(item.id);
  const { adjustItem } = useStore();
  const { openDetail } = useUI();
  const { fly } = useFly();
  const artRef = useRef<HTMLDivElement>(null);
  const soldOut = !item.available;

  const add = () => {
    adjustItem(item.id, 1);
    fly(artRef.current, item.image);
  };

  return (
    <motion.article
      whileHover={{ y: -5 }}
      transition={spring.soft}
      className="group flex h-full flex-col overflow-hidden rounded-[26px] border border-line/60 bg-cream/70 shadow-card transition-shadow duration-500 ease-out-soft hover:shadow-lift"
    >
      <button
        type="button"
        onClick={() => openDetail(item.id)}
        data-cursor="view"
        data-cursor-label={soldOut ? "Details" : "View"}
        className="block text-left focus-visible:outline-offset-[-3px]"
        aria-label={`${item.name}, ${money(item.price)}${soldOut ? ", sold out" : ""}. View details`}
      >
        <div ref={artRef} className="relative m-2.5 mb-0 aspect-[4/3] overflow-hidden rounded-[20px]">
          <div className={`h-full w-full transition-transform duration-[1400ms] ease-out-soft group-hover:scale-[1.05] ${soldOut ? "opacity-60 grayscale-[0.7]" : ""}`}>
            <MediaSlot poster={item.image} ambient="auto" ambientOnHover />
          </div>
          {soldOut && (
            <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-cream">Sold out</span>
          )}
        </div>
        <div className="px-5 pt-4">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-[20px] font-normal leading-[1.15]">{item.name}</h3>
            <span className="shrink-0 font-display text-[18px] tnum">{money(item.price)}</span>
          </div>
          <p className="mt-1 truncate text-[14px] italic text-ink-faint">{item.note}</p>
        </div>
      </button>

      <div className="mt-auto flex items-center justify-between gap-3 px-5 pb-4 pt-4">
        <div className="flex min-w-0 flex-wrap gap-1.5">
          {item.tags.slice(0, 2).map((t) => (
            <TagPill key={t} tag={t} compact />
          ))}
        </div>
        <div className="shrink-0" data-cursor="add">
          {qty > 0 && !soldOut ? (
            <QuantityStepper size="sm" value={qty} label={`Quantity of ${item.name} in bag`} onChange={(next) => (next > qty ? add() : adjustItem(item.id, -1))} />
          ) : (
            <button
              type="button"
              data-cursor="add"
              onClick={add}
              disabled={soldOut}
              className="btn btn-ink h-11 min-w-11 px-4"
              aria-label={soldOut ? `${item.name} is sold out` : `Add ${item.name} to bag`}
            >
              <PlusIcon width={16} height={16} /> {soldOut ? "Sold out" : "Add"}
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
