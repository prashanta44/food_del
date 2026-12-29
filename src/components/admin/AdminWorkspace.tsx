import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useRef, useState, type KeyboardEvent } from "react";
import { DEMO_ADMIN } from "../../data/seed";
import { ease, spring } from "../../lib/motion";
import { ACTIVE_STATUSES } from "../../lib/orders";
import { useStore } from "../../store/store";
import { useUI } from "../../store/ui";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { ArrowLeftIcon, BellIcon, RefreshIcon, ShieldIcon } from "../ui/Icons";
import { DemoBadge } from "../ui/Tags";
import { KpiStrip } from "./KpiStrip";
import { MenuManager } from "./MenuManager";
import { OrdersQueue } from "./OrdersQueue";

const TABS = [
  { id: "orders", label: "Orders queue" },
  { id: "menu", label: "Menu manager" },
] as const;
type TabId = (typeof TABS)[number]["id"];

/** Role gate: only Demo Admins see the workspace. */
export function AdminRoute() {
  const { state, setSession } = useStore();
  const ui = useUI();
  if (state.session.role === "admin") return <AdminWorkspace />;

  return (
    <section className="container-page grid min-h-[78vh] place-items-center pb-20 pt-32" aria-labelledby="gate-title">
      <div className="card max-w-md p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-ink text-cream">
          <ShieldIcon width={24} height={24} />
        </span>
        <h1 id="gate-title" className="mt-5 text-[30px] font-light">
          The kitchen workspace is for admins
        </h1>
        <p className="mt-2 text-ink-soft">
          You're browsing as <strong className="font-semibold text-ink">{state.session.role === "guest" ? "a Guest" : "a Demo User"}</strong>. Switch to the Demo Admin role to manage the menu and orders.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            className="btn btn-ink"
            onClick={() => {
              setSession(DEMO_ADMIN);
              ui.notify("Switched to Demo Admin");
            }}
          >
            Switch to Admin
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => ui.go("store")}>
            <ArrowLeftIcon width={16} height={16} /> Back to storefront
          </button>
        </div>
      </div>
    </section>
  );
}

function AdminWorkspace() {
  const { state, simulateIncomingOrder, resetDemo } = useStore();
  const { notify } = useUI();
  const [tab, setTab] = useState<TabId>("orders");
  const [confirmReset, setConfirmReset] = useState(false);
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({ orders: null, menu: null });
  const activeCount = state.orders.filter((o) => ACTIVE_STATUSES.includes(o.status)).length;

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = TABS.findIndex((t) => t.id === tab);
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const id = TABS[next].id;
    setTab(id);
    tabRefs.current[id]?.focus();
  };

  return (
    <section className="container-page pb-24 pt-28" aria-labelledby="admin-title">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <div className="flex items-center gap-2">
            <DemoBadge tone="accent">Demo admin</DemoBadge>
            <span className="text-[13px] text-ink-faint">Signed in as {state.session.name}</span>
          </div>
          <h1 id="admin-title" className="mt-3 text-[clamp(2.2rem,4vw,3.2rem)] font-light leading-none">
            Kitchen workspace
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => {
              const o = simulateIncomingOrder();
              if (o) {
                setTab("orders");
                notify(`New demo order ${o.id} received`);
              } else notify("Nothing is available to order — switch a dish back on");
            }}
          >
            <BellIcon width={16} height={16} /> Simulate incoming order
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => setConfirmReset(true)}>
            <RefreshIcon width={16} height={16} /> Reset demo data
          </button>
        </div>
      </div>

      <div className="mt-8">
        <KpiStrip />
      </div>

      <LayoutGroup id="admin-tabs">
        <div role="tablist" aria-label="Workspace sections" className="mt-10 flex gap-6 border-b border-line">
          {TABS.map((t) => {
            const on = tab === t.id;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[t.id] = el;
                }}
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={on}
                aria-controls={`panel-${t.id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setTab(t.id)}
                onKeyDown={onTabKey}
                className={`relative -mb-px flex items-center gap-2 pb-3 pt-1 text-[15px] font-medium transition-colors ${on ? "text-ink" : "text-ink-faint hover:text-ink-soft"}`}
              >
                {t.label}
                {t.id === "orders" && activeCount > 0 && (
                  <span className="rounded-full bg-accent px-1.5 py-px text-[11px] font-semibold text-cream tnum" aria-label={`${activeCount} active`}>
                    {activeCount}
                  </span>
                )}
                {t.id === "menu" && <span className="text-[12px] text-ink-faint tnum">{state.menu.length}</span>}
                {on && <motion.span layoutId="admin-tab-underline" transition={spring.pill} className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-accent" />}
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          role="tabpanel"
          id={`panel-${tab}`}
          aria-labelledby={`tab-${tab}`}
          tabIndex={0}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: ease.out }}
          className="mt-6 outline-none focus-visible:ring-2 focus-visible:ring-accent/40 rounded-2xl"
        >
          {tab === "orders" ? <OrdersQueue /> : <MenuManager />}
        </motion.div>
      </AnimatePresence>

      <ConfirmDialog
        open={confirmReset}
        title="Reset demo data?"
        body="This restores the original menu and sample orders and empties the bag. Your demo role stays the same."
        confirmLabel="Reset everything"
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemo();
          notify("Demo data restored");
        }}
      />
    </section>
  );
}
