import { motion } from "motion/react";
import { useId, useRef, useState } from "react";
import { CATEGORIES } from "../../data/seed";
import { money } from "../../lib/format";
import { spring } from "../../lib/motion";
import { useFly } from "../../store/fly";
import { defaultOptions, useStore } from "../../store/store";
import { useUI } from "../../store/ui";
import type { MenuItem, SpiceLevel } from "../../types";
import { Dialog, DialogClose } from "../ui/Dialog";
import { MediaSlot } from "../ui/MediaSlot";
import { ClockIcon } from "../ui/Icons";
import { QuantityStepper } from "../ui/QuantityStepper";
import { Switch } from "../ui/Switch";
import { TagPill } from "../ui/Tags";

const SPICE: { id: SpiceLevel; label: string }[] = [
  { id: "mild", label: "Mild" },
  { id: "medium", label: "Medium" },
  { id: "hot", label: "Hot" },
];

export function DishDetail() {
  const { detailId, openDetail } = useUI();
  const { state } = useStore();
  const item = state.menu.find((m) => m.id === detailId);
  const titleId = useId();
  return (
    <Dialog open={!!item} onClose={() => openDetail(null)} labelledBy={titleId} variant="drawer" width="max-w-[520px]">
      {item && <DetailBody key={item.id} item={item} titleId={titleId} />}
    </Dialog>
  );
}

function DetailBody({ item, titleId }: { item: MenuItem; titleId: string }) {
  const { addToCart } = useStore();
  const { openDetail, notify } = useUI();
  const { fly } = useFly();
  const artRef = useRef<HTMLDivElement>(null);
  const noteId = useId();

  const [qty, setQty] = useState(1);
  const [options, setOptions] = useState(() => defaultOptions(item));
  const category = CATEGORIES.find((c) => c.id === item.category)?.label;
  const soldOut = !item.available;

  const add = () => {
    addToCart(item.id, qty, options);
    fly(artRef.current, item.image);
    notify(`Added ${qty} × ${item.name}`);
    openDetail(null);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div ref={artRef} className="relative aspect-[4/3] overflow-hidden">
          <div className={`h-full w-full ${soldOut ? "grayscale-[0.6]" : ""}`}>
            <MediaSlot poster={item.image} loop={item.loop} alt={`${item.name}, plated`} />
          </div>
          <div className="glass absolute right-3 top-3 rounded-full">
            <DialogClose onClick={() => openDetail(null)} />
          </div>
        </div>

        <div className="px-6 pb-6 pt-6 sm:px-7">
          <p className="eyebrow">{category}</p>
          <h2 id={titleId} className="mt-3 text-[clamp(1.9rem,3vw,2.5rem)] font-light leading-[1.08]">
            {item.name}
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-2 font-display text-2xl tnum">{money(item.price)}</span>
            {item.tags.map((t) => (
              <TagPill key={t} tag={t} />
            ))}
            <span className="inline-flex items-center gap-1 text-[13px] text-ink-faint tnum">
              <ClockIcon width={14} height={14} /> {item.prepMinutes} min on the fire
            </span>
          </div>
          <p className="mt-2 font-display text-[18px] italic text-ink-soft">{item.note}</p>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">{item.description}</p>
          {item.ingredients.length > 0 && (
            <div className="mt-5">
              <h3 className="eyebrow !font-sans">Ingredients</h3>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {item.ingredients.map((ing) => (
                  <li key={ing} className="rounded-full border border-line px-3 py-1 text-[13px] text-ink-soft">
                    {ing}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {soldOut ? (
            <p className="mt-8 rounded-2xl bg-paper-2 p-4 text-[15px] text-ink-soft">
              This one has sold out for tonight. It's usually back on the next service.
            </p>
          ) : (
            <div className="mt-8 space-y-6">
              {item.spiceAdjustable && (
                <fieldset>
                  <legend className="field-label">Spice level</legend>
                  <div className="inline-flex rounded-full border border-line bg-cream/70 p-1">
                    {SPICE.map((s) => {
                      const on = options.spice === s.id;
                      return (
                        <label key={s.id} className={`relative cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${on ? "text-cream" : "text-ink-soft hover:text-ink"} has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent`}>
                          <input
                            type="radio"
                            name={`spice-${item.id}`}
                            value={s.id}
                            checked={on}
                            onChange={() => setOptions((o) => ({ ...o, spice: s.id }))}
                            className="sr-only"
                          />
                          {on && <motion.span layoutId={`spice-pill-${item.id}`} transition={spring.pill} className="absolute inset-0 rounded-full bg-accent" />}
                          <span className="relative">{s.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              <div className="flex items-center justify-between gap-4 rounded-2xl border border-line/70 bg-cream/50 px-4 py-3">
                <div>
                  <p className="text-[15px] font-medium">Include cutlery</p>
                  <p className="text-[13px] text-ink-faint">We skip it by default to save waste.</p>
                </div>
                <Switch checked={options.cutlery} onChange={(v) => setOptions((o) => ({ ...o, cutlery: v }))} label="Include cutlery" hideLabel />
              </div>

              <div>
                <label htmlFor={noteId} className="field-label">
                  Note for the kitchen <span className="text-ink-faint">(optional)</span>
                </label>
                <textarea
                  id={noteId}
                  className="field min-h-[84px] resize-none"
                  maxLength={140}
                  placeholder="Allergies, sauce on the side…"
                  value={options.note}
                  onChange={(e) => setOptions((o) => ({ ...o, note: e.target.value }))}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 border-t border-line bg-paper px-6 py-4 sm:px-7">
          {!soldOut && <QuantityStepper value={qty} onChange={setQty} min={1} label={`Quantity of ${item.name}`} />}
          <button type="button" className="btn btn-primary flex-1 py-3.5" onClick={add} disabled={soldOut}>
            {soldOut ? "Sold out tonight" : (
              <>
                Add to bag <span aria-hidden>·</span> <span className="tnum">{money(item.price * qty)}</span>
              </>
            )}
          </button>
      </div>
    </div>
  );
}
