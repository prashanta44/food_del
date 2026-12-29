import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect } from "react";
import { isToday, money } from "../../lib/format";
import { ease } from "../../lib/motion";
import { ACTIVE_STATUSES } from "../../lib/orders";
import { useStore } from "../../store/store";

function AnimatedNumber({ value, format }: { value: number; format: (n: number) => string }) {
  const mv = useMotionValue(value);
  const display = useTransform(mv, (v) => format(Math.round(v)));
  useEffect(() => {
    const controls = animate(mv, value, { duration: 0.9, ease: ease.out });
    return () => controls.stop();
  }, [mv, value]);
  return <motion.span className="tnum">{display}</motion.span>;
}

export function KpiStrip() {
  const { state } = useStore();
  const active = state.orders.filter((o) => ACTIVE_STATUSES.includes(o.status)).length;
  const revenue = state.orders.filter((o) => o.status !== "cancelled" && isToday(o.createdAt)).reduce((n, o) => n + o.total, 0);
  const soldOut = state.menu.filter((m) => !m.available).length;

  const kpis = [
    { label: "Active orders", value: active, format: String, hint: "Received → out for delivery" },
    { label: "Today's demo revenue", value: revenue, format: money, hint: "Excludes cancelled" },
    { label: "Menu items", value: state.menu.length, format: String, hint: `${state.menu.length - soldOut} available` },
    { label: "Sold out", value: soldOut, format: String, hint: soldOut ? "Hidden from checkout" : "Everything is on" },
  ];

  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[22px] border border-line bg-line lg:grid-cols-4">
      {kpis.map((k) => (
        <div key={k.label} className="bg-cream/80 px-5 py-5">
          <dt className="text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-faint">{k.label}</dt>
          <dd className="mt-2 font-display text-[clamp(1.8rem,3vw,2.4rem)] font-light leading-none">
            <AnimatedNumber value={k.value} format={k.format} />
          </dd>
          <dd className="mt-2 text-[12.5px] text-ink-faint">{k.hint}</dd>
        </div>
      ))}
    </dl>
  );
}
