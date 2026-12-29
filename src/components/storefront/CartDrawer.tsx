import { AnimatePresence, motion } from "motion/react";
import { useId, useMemo, useState } from "react";
import { computeOrderTotals, DELIVERY, DEMO_ADDRESSES, PROMO } from "../../data/seed";
import { money, plural } from "../../lib/format";
import { ease } from "../../lib/motion";
import { describeOptions } from "../../lib/orders";
import { buildSlots } from "../../lib/slots";
import { useStore } from "../../store/store";
import { useUI } from "../../store/ui";
import type { Order } from "../../types";
import { Dialog, DialogClose } from "../ui/Dialog";
import { DishArt } from "../ui/DishArt";
import { ArrowIcon, BagIcon } from "../ui/Icons";
import { QuantityStepper } from "../ui/QuantityStepper";
import { Switch } from "../ui/Switch";
import { DemoBadge } from "../ui/Tags";

export function CartDrawer() {
  const { cartOpen, setCartOpen } = useUI();
  const titleId = useId();
  return (
    <Dialog open={cartOpen} onClose={() => setCartOpen(false)} labelledBy={titleId} variant="drawer">
      <CartBody titleId={titleId} />
    </Dialog>
  );
}

const OTHER = "__other__";

function CartBody({ titleId }: { titleId: string }) {
  const { cartLines, cartCount, setLineQty, placeOrder, state } = useStore();
  const ui = useUI();
  const [placed, setPlaced] = useState<Order | null>(null);

  const slots = useMemo(() => buildSlots(), []);
  const [slotId, setSlotId] = useState(slots[0].id);
  const [addressChoice, setAddressChoice] = useState(DEMO_ADDRESSES[0]);
  const [customAddress, setCustomAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [promo, setPromo] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const addressId = useId();
  const customId = useId();
  const notesId = useId();

  const orderable = cartLines.filter((l) => l.item.available);
  const unavailable = cartLines.length - orderable.length;
  const totals = computeOrderTotals(
    orderable.map((l) => ({ itemId: l.itemId, name: l.item.name, unitPrice: l.item.price, qty: l.qty, options: l.options })),
    promo,
  );
  const address = addressChoice === OTHER ? customAddress.trim() : addressChoice;
  const canPlace = orderable.length > 0 && address.length > 0 && !submitting;
  const toFree = DELIVERY.freeOver - (totals.subtotal - totals.discount);

  const close = () => ui.setCartOpen(false);

  const submit = () => {
    if (!canPlace) return;
    setSubmitting(true);
    // A short, honest pause so the state change reads as an action.
    window.setTimeout(() => {
      const order = placeOrder({
        slot: slots.find((s) => s.id === slotId)!.label,
        address,
        notes,
        promoApplied: promo,
      });
      setSubmitting(false);
      if (order) setPlaced(order);
    }, 650);
  };

  return (
    <>
      <div className="flex items-center justify-between border-b border-line px-6 py-5">
        <div className="flex items-center gap-3">
          <h2 id={titleId} className="text-[26px] font-normal">
            {placed ? "Order placed" : "Your bag"}
          </h2>
          {!placed && cartCount > 0 && <span className="text-sm text-ink-faint tnum">{plural(cartCount, "item")}</span>}
        </div>
        <DialogClose onClick={close} label="Close bag" />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {placed ? (
          <Confirmation key="done" order={placed} onClose={close} />
        ) : cartLines.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-1 flex-col items-center justify-center px-8 text-center"
          >
            <span className="grid h-20 w-20 place-items-center rounded-full bg-paper-2 text-ink-faint">
              <BagIcon width={30} height={30} />
            </span>
            <p className="mt-6 font-display text-[26px] font-light">Your bag is quiet.</p>
            <p className="mt-2 max-w-xs text-ink-soft">The biryani travels sealed — start there.</p>
            <button
              type="button"
              className="btn btn-primary mt-7"
              onClick={() => {
                close();
                ui.go("store", "menu");
              }}
            >
              Browse the menu <ArrowIcon width={16} height={16} />
            </button>
          </motion.div>
        ) : (
          <motion.div key="bag" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.35, ease: ease.out }} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <ul className="space-y-4">
                <AnimatePresence initial={false}>
                  {cartLines.map((l) => (
                    <motion.li
                      key={l.lineId}
                      layout
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.4, ease: ease.out }}
                      className="overflow-hidden"
                    >
                      <div className="flex gap-4">
                        <div className={`h-[72px] w-[72px] shrink-0 overflow-hidden rounded-2xl ${l.item.available ? "" : "opacity-50 grayscale"}`}>
                          <DishArt image={l.item.image} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <p className="font-display text-[17px] leading-tight">{l.item.name}</p>
                            <span className="text-[15px] tnum">{money(l.item.price * l.qty)}</span>
                          </div>
                          {describeOptions(l.options) && <p className="mt-0.5 truncate text-[13px] text-ink-faint">{describeOptions(l.options)}</p>}
                          <div className="mt-2 flex items-center justify-between gap-3">
                            {l.item.available ? (
                              <QuantityStepper size="sm" value={l.qty} onChange={(q) => setLineQty(l.lineId, q)} label={`Quantity of ${l.item.name}`} />
                            ) : (
                              <span className="text-[13px] font-medium text-accent">Sold out — not included</span>
                            )}
                            <button type="button" className="text-[13px] text-ink-faint underline-offset-4 hover:text-ink hover:underline" onClick={() => setLineQty(l.lineId, 0)}>
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>

              <div className="mt-8 space-y-6 border-t border-line pt-6">
                <fieldset>
                  <legend className="field-label">Delivery time</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {slots.map((s) => (
                      <label
                        key={s.id}
                        className={`cursor-pointer rounded-2xl border px-3.5 py-2.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                          slotId === s.id ? "border-ink bg-cream" : "border-line hover:border-ink/40"
                        }`}
                      >
                        <input type="radio" name="slot" value={s.id} checked={slotId === s.id} onChange={() => setSlotId(s.id)} className="sr-only" />
                        <span className="block text-[13.5px] font-medium leading-snug tnum">{s.label.replace("Today · ", "")}</span>
                        <span className="block text-[12px] text-ink-faint">{s.id === "asap" ? s.detail : "Today"}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div>
                  <label htmlFor={addressId} className="field-label">
                    Deliver to <span className="text-ink-faint">(demo addresses)</span>
                  </label>
                  <select id={addressId} className="field" value={addressChoice} onChange={(e) => setAddressChoice(e.target.value)}>
                    {DEMO_ADDRESSES.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                    <option value={OTHER}>Another address…</option>
                  </select>
                  <AnimatePresence initial={false}>
                    {addressChoice === OTHER && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <label htmlFor={customId} className="sr-only">
                          Delivery address
                        </label>
                        <input
                          id={customId}
                          className="field mt-2"
                          placeholder="Street, number, apartment"
                          value={customAddress}
                          onChange={(e) => setCustomAddress(e.target.value)}
                          aria-invalid={customAddress.trim() === "" ? "true" : undefined}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div>
                  <label htmlFor={notesId} className="field-label">
                    Note for the rider <span className="text-ink-faint">(optional)</span>
                  </label>
                  <input id={notesId} className="field" maxLength={120} placeholder="Gate code, leave at door…" value={notes} onChange={(e) => setNotes(e.target.value)} />
                </div>

                <div className="flex items-center justify-between gap-4 rounded-2xl border border-dashed border-line px-4 py-3">
                  <div>
                    <p className="text-[14px] font-medium">
                      Demo promo <span className="font-mono text-[13px] tracking-wide text-accent">{PROMO.code}</span>
                    </p>
                    <p className="text-[12.5px] text-ink-faint">{PROMO.label}</p>
                  </div>
                  <Switch checked={promo} onChange={setPromo} label={`Apply demo promo code ${PROMO.code}`} hideLabel />
                </div>
              </div>
            </div>

            <div className="border-t border-line bg-paper-2/60 px-6 pb-6 pt-4">
              <dl className="space-y-1.5 text-[14px]">
                <Row label="Subtotal" value={money(totals.subtotal)} />
                <AnimatePresence initial={false}>
                  {totals.discount > 0 && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                      <Row label={`Promo ${PROMO.code}`} value={`− ${money(totals.discount)}`} accent />
                    </motion.div>
                  )}
                </AnimatePresence>
                <Row label="Delivery (demo fee)" value={totals.deliveryFee === 0 ? "Free" : money(totals.deliveryFee)} />
                <div className="flex items-baseline justify-between border-t border-line pt-2.5">
                  <dt className="font-medium">Total</dt>
                  <dd className="font-display text-[24px] tnum">{money(totals.total)}</dd>
                </div>
              </dl>
              {toFree > 0 && totals.subtotal > 0 && <p className="mt-1 text-[12.5px] text-ink-faint tnum">Add {money(toFree)} more for free delivery.</p>}
              {unavailable > 0 && <p className="mt-1 text-[12.5px] text-accent">{plural(unavailable, "sold-out line")} won't be included.</p>}

              <button type="button" className="btn btn-primary mt-4 w-full py-4 text-[15px]" disabled={!canPlace} onClick={submit} aria-busy={submitting}>
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-cream/40 border-t-cream" aria-hidden /> Placing demo order…
                  </>
                ) : (
                  <>
                    Place Demo Order <span aria-hidden>·</span> <span className="tnum">{money(totals.total)}</span>
                  </>
                )}
              </button>
              <p className="mt-2.5 text-center text-[12px] text-ink-faint">
                Demo checkout — no real charges{state.session.role === "guest" ? ". Sign in as Demo User to keep an order history." : "."}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex justify-between">
      <dt className="text-ink-soft">{label}</dt>
      <dd className={`tnum ${accent ? "text-accent" : ""}`}>{value}</dd>
    </div>
  );
}

function Confirmation({ order, onClose }: { order: Order; onClose: () => void }) {
  const ui = useUI();
  const { state } = useStore();
  const canTrack = state.session.role !== "guest" && !!order.customer.email;

  return (
    <motion.div
      key="done"
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: ease.out }}
      className="flex flex-1 flex-col overflow-y-auto px-6 py-8"
    >
      <div className="flex flex-col items-center text-center">
        <motion.svg width="88" height="88" viewBox="0 0 88 88" aria-hidden initial="hidden" animate="shown">
          <motion.circle
            cx="44"
            cy="44"
            r="40"
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="2"
            variants={{ hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1 } }}
            transition={{ duration: 0.9, ease: ease.out }}
          />
          <motion.path
            d="M28 45 l11 11 l22 -24"
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            variants={{ hidden: { pathLength: 0 }, shown: { pathLength: 1 } }}
            transition={{ duration: 0.6, ease: ease.out, delay: 0.6 }}
          />
        </motion.svg>
        <div className="mt-5">
          <DemoBadge tone="accent">Demo · no real charges</DemoBadge>
        </div>
        <h3 className="mt-4 text-[34px] font-light leading-tight">Order placed (Demo)</h3>
        <p className="mt-2 max-w-xs text-ink-soft">The kitchen has your ticket.</p>
      </div>

      <dl className="mt-8 divide-y divide-line rounded-2xl border border-line bg-cream/60 text-[14px]">
        {[
          ["Order", order.id],
          ["Arriving", order.slot],
          ["Deliver to", order.address],
          ["Total", money(order.total)],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-6 px-4 py-3">
            <dt className="text-ink-faint">{k}</dt>
            <dd className="text-right font-medium tnum">{v}</dd>
          </div>
        ))}
      </dl>

      <ul className="mt-5 space-y-1 text-[14px] text-ink-soft">
        {order.lines.map((l, i) => (
          <li key={i} className="flex justify-between gap-3">
            <span>
              {l.qty} × {l.name}
            </span>
            <span className="tnum">{money(l.unitPrice * l.qty)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto grid gap-2 pt-8">
        {canTrack ? (
          <button
            type="button"
            className="btn btn-ink w-full"
            onClick={() => {
              onClose();
              ui.go("orders");
            }}
          >
            Follow it in order history <ArrowIcon width={16} height={16} />
          </button>
        ) : (
          <p className="rounded-2xl bg-paper-2 px-4 py-3 text-center text-[13px] text-ink-soft">Guest orders aren't kept in a history. Sign in as Demo User next time to follow along.</p>
        )}
        <button
          type="button"
          className="btn btn-quiet w-full"
          onClick={() => {
            onClose();
            ui.go("store", "menu");
          }}
        >
          Back to the menu
        </button>
      </div>
    </motion.div>
  );
}
