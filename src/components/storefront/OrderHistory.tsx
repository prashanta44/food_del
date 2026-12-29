import { motion } from "motion/react";
import { DEMO_USER } from "../../data/seed";
import { clock, money, timeAgo } from "../../lib/format";
import { ease } from "../../lib/motion";
import { describeOptions, PIPELINE, STATUS_META } from "../../lib/orders";
import { useStore } from "../../store/store";
import { useUI } from "../../store/ui";
import type { Order } from "../../types";
import { ArrowIcon, UserIcon } from "../ui/Icons";
import { DemoBadge } from "../ui/Tags";

export function OrderHistory() {
  const { state, setSession } = useStore();
  const ui = useUI();
  const { session } = state;

  if (session.role === "guest") {
    return (
      <section className="container-page grid min-h-[70vh] place-items-center pb-20 pt-32" aria-labelledby="history-gate">
        <div className="card max-w-md p-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent-soft text-accent-deep">
            <UserIcon width={24} height={24} />
          </span>
          <h1 id="history-gate" className="mt-5 text-[30px] font-light">
            Your demo orders live here
          </h1>
          <p className="mt-2 text-ink-soft">Sign in as the Demo User to place orders and watch them move through the kitchen.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setSession(DEMO_USER);
                ui.notify("Signed in as Demo User (demo)");
              }}
            >
              Continue as Demo User
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => ui.setLoginOpen(true)}>
              Other options
            </button>
          </div>
        </div>
      </section>
    );
  }

  const mine = state.orders.filter((o) => o.customer.email && o.customer.email === session.email).sort((a, b) => b.createdAt - a.createdAt);

  return (
    <section className="container-page pb-24 pt-32" aria-labelledby="history-title">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="eyebrow">Signed in as {session.name}</p>
          <h1 id="history-title" className="mt-3 text-[clamp(2.2rem,4vw,3.4rem)] font-light">
            Your orders
          </h1>
        </div>
        <button type="button" className="btn btn-quiet" onClick={() => ui.go("store", "menu")}>
          Order something <ArrowIcon width={16} height={16} />
        </button>
      </div>

      {mine.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-display text-[28px] font-light">Nothing yet this session.</p>
          <p className="mt-2 text-ink-soft">Place a demo order and it will appear here, updated live as the kitchen moves it along.</p>
        </div>
      ) : (
        <ul className="mt-8 grid gap-5 lg:grid-cols-2">
          {mine.map((o, i) => (
            <motion.li key={o.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: ease.out, delay: i * 0.05 }}>
              <OrderCard order={o} />
            </motion.li>
          ))}
        </ul>
      )}
    </section>
  );
}

function OrderCard({ order }: { order: Order }) {
  const { addToCart, state } = useStore();
  const ui = useUI();
  const meta = STATUS_META[order.status];
  const step = PIPELINE.indexOf(order.status);

  const reorder = () => {
    let added = 0;
    for (const l of order.lines) {
      const item = state.menu.find((m) => m.id === l.itemId && m.available);
      if (item) {
        addToCart(item.id, l.qty, l.options);
        added += l.qty;
      }
    }
    if (added > 0) {
      ui.notify(`Added ${added} ${added === 1 ? "item" : "items"} to your bag`);
      ui.setCartOpen(true);
    } else {
      ui.notify("Those dishes aren't available right now");
    }
  };

  return (
    <article className="card h-full p-6" aria-labelledby={`order-${order.id}`}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 id={`order-${order.id}`} className="font-display text-[22px] tnum">
              {order.id}
            </h2>
            <DemoBadge />
          </div>
          <p className="mt-0.5 text-[13px] text-ink-faint">
            Placed {timeAgo(order.createdAt)} · {order.slot}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-[12px] font-semibold ${meta.tone}`}>{meta.label}</span>
      </header>

      {order.status === "cancelled" ? (
        <p className="mt-5 rounded-xl bg-paper-2 px-4 py-3 text-[14px] text-ink-soft">This order was cancelled by the kitchen. No charge was made — it's a demo.</p>
      ) : (
        <ol className="mt-6 grid grid-cols-4 gap-2" aria-label="Order progress">
          {PIPELINE.map((s, i) => {
            const done = i <= step;
            const at = order.history.find((h) => h.status === s)?.at;
            return (
              <li key={s} className="min-w-0" aria-current={i === step ? "step" : undefined}>
                <div className="h-1 overflow-hidden rounded-full bg-line">
                  <motion.div className="h-full origin-left bg-accent" initial={false} animate={{ scaleX: done ? 1 : 0 }} transition={{ duration: 0.8, ease: ease.out }} />
                </div>
                <p className={`mt-2 truncate text-[12px] ${done ? "font-medium text-ink" : "text-ink-faint"}`}>{STATUS_META[s].label}</p>
                <p className="text-[11px] text-ink-faint tnum">{at ? clock(at) : "—"}</p>
              </li>
            );
          })}
        </ol>
      )}

      <ul className="mt-6 space-y-1.5 border-t border-line pt-4 text-[14px]">
        {order.lines.map((l, i) => (
          <li key={i} className="flex justify-between gap-3">
            <span className="min-w-0">
              <span className="tnum">{l.qty}</span> × {l.name}
              {describeOptions(l.options) && <span className="block truncate text-[12.5px] text-ink-faint">{describeOptions(l.options)}</span>}
            </span>
            <span className="tnum text-ink-soft">{money(l.unitPrice * l.qty)}</span>
          </li>
        ))}
      </ul>

      {order.notes && (
        <p className="mt-3 rounded-xl bg-accent-soft/60 px-3 py-2 text-[13px] text-accent-deep">
          <span className="sr-only">Note for the rider: </span>“{order.notes}”
        </p>
      )}

      <footer className="mt-4 flex items-center justify-between border-t border-line pt-4">
        <span className="font-display text-xl tnum">{money(order.total)}</span>
        <button type="button" className="btn btn-quiet btn-sm" onClick={reorder}>
          Order again
        </button>
      </footer>
    </article>
  );
}
