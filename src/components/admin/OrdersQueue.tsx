import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useState } from "react";
import { money, timeAgo } from "../../lib/format";
import { ease, spring } from "../../lib/motion";
import { ADVANCE_LABEL, describeOptions, nextStatus, STATUS_META } from "../../lib/orders";
import { useStore } from "../../store/store";
import { useUI } from "../../store/ui";
import type { Order, OrderStatus } from "../../types";
import { ArrowIcon, PinIcon } from "../ui/Icons";
import { DemoBadge } from "../ui/Tags";

const FILTERS: (OrderStatus | "all")[] = ["all", "received", "preparing", "out", "delivered", "cancelled"];

export function OrdersQueue() {
  const { state } = useStore();
  const [filter, setFilter] = useState<OrderStatus | "all">("all");

  const counts = Object.fromEntries(FILTERS.map((f) => [f, f === "all" ? state.orders.length : state.orders.filter((o) => o.status === f).length]));
  const visible = state.orders.filter((o) => filter === "all" || o.status === filter).sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div>
      <LayoutGroup id="order-filters">
        <div role="group" aria-label="Filter orders by status" className="flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none]">
          {FILTERS.map((f) => {
            const on = filter === f;
            return (
              <button key={f} type="button" aria-pressed={on} onClick={() => setFilter(f)} className={`chip ${on ? "!text-cream" : ""}`}>
                {on && <motion.span layoutId="order-filter-pill" transition={spring.pill} className="absolute inset-0 rounded-full bg-ink" />}
                <span className="relative">{f === "all" ? "All" : STATUS_META[f].label}</span>
                <span className={`relative text-[12px] tnum ${on ? "text-cream/70" : "text-ink-faint"}`}>{counts[f]}</span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {visible.length === 0 ? (
        <p className="py-20 text-center text-ink-soft">No orders with this status right now.</p>
      ) : (
        <ul className="mt-6 grid gap-4 xl:grid-cols-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((o) => (
              <motion.li
                key={o.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.45, ease: ease.out }}
              >
                <OrderTicket order={o} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}

function OrderTicket({ order }: { order: Order }) {
  const { setOrderStatus } = useStore();
  const { notify } = useUI();
  const meta = STATUS_META[order.status];
  const next = nextStatus(order.status);
  const terminal = order.status === "delivered" || order.status === "cancelled";

  const setStatus = (s: OrderStatus) => {
    setOrderStatus(order.id, s);
    notify(`${order.id} → ${STATUS_META[s].label}`);
  };

  return (
    <article className={`card flex h-full flex-col p-5 transition-opacity ${terminal ? "opacity-75" : ""}`} aria-labelledby={`ticket-${order.id}`}>
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 shrink-0 rounded-full ${meta.dot}`} aria-hidden />
            <h3 id={`ticket-${order.id}`} className="font-display text-[20px] tnum">
              {order.id}
            </h3>
            <DemoBadge />
          </div>
          <p className="mt-0.5 truncate text-[13px] text-ink-soft">{order.customer.label}</p>
        </div>
        <div className="text-right">
          <span className={`inline-block rounded-full px-2.5 py-1 text-[12px] font-semibold ${meta.tone}`}>{meta.label}</span>
          <p className="mt-1 text-[12px] text-ink-faint">{timeAgo(order.createdAt)}</p>
        </div>
      </header>

      <div className="mt-4 grid gap-1 text-[13px] text-ink-soft sm:grid-cols-2">
        <p>
          <span className="text-ink-faint">Slot · </span>
          <span className="tnum">{order.slot}</span>
        </p>
        <p className="flex items-start gap-1 sm:justify-end">
          <PinIcon width={14} height={14} className="mt-0.5 shrink-0 text-ink-faint" />
          <span className="truncate">{order.address}</span>
        </p>
      </div>

      <ul className="mt-4 space-y-1 border-t border-dashed border-line pt-3 text-[14px]">
        {order.lines.map((l, i) => (
          <li key={i} className="flex justify-between gap-3">
            <span className="min-w-0">
              <strong className="font-semibold tnum">{l.qty}×</strong> {l.name}
              {describeOptions(l.options) && <span className="block truncate text-[12.5px] text-accent">{describeOptions(l.options)}</span>}
            </span>
            <span className="tnum text-ink-soft">{money(l.unitPrice * l.qty)}</span>
          </li>
        ))}
      </ul>

      {order.notes && <p className="mt-3 rounded-xl bg-accent-soft/60 px-3 py-2 text-[13px] text-accent-deep">“{order.notes}”</p>}

      <div className="min-h-4 flex-1" aria-hidden />
      <footer className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <span className="mr-auto font-display text-[20px] tnum">
          {money(order.total)}
          {order.promo && <span className="ml-2 align-middle font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-faint">{order.promo}</span>}
        </span>
        <label className="sr-only" htmlFor={`status-${order.id}`}>
          Set status for {order.id}
        </label>
        <select id={`status-${order.id}`} value={order.status} onChange={(e) => setStatus(e.target.value as OrderStatus)} className="field !w-auto !rounded-full !py-1.5 !pl-3 !pr-8 text-[13px]">
          {(Object.keys(STATUS_META) as OrderStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_META[s].label}
            </option>
          ))}
        </select>
        {!terminal && (
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => setStatus("cancelled")}>
            Cancel
          </button>
        )}
        {next && (
          <button type="button" className="btn btn-ink btn-sm" onClick={() => setStatus(next)}>
            {ADVANCE_LABEL[order.status]} <ArrowIcon width={14} height={14} />
          </button>
        )}
      </footer>
    </article>
  );
}
