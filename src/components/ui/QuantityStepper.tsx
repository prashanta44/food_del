import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ease } from "../../lib/motion";
import { MinusIcon, PlusIcon } from "./Icons";

interface Props {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  /** Accessible name for the group, e.g. "Quantity of Ember Flatbread". */
  label: string;
  size?: "sm" | "md";
}

const variants = {
  enter: (dir: number) => ({ y: dir * 14, opacity: 0, filter: "blur(2px)" }),
  center: { y: 0, opacity: 1, filter: "blur(0px)" },
  exit: (dir: number) => ({ y: dir * -14, opacity: 0, filter: "blur(2px)" }),
};

export function QuantityStepper({ value, onChange, min = 0, max = 20, label, size = "md" }: Props) {
  const [dir, setDir] = useState(1);
  const sm = size === "sm";
  const btn = `grid place-items-center rounded-full text-ink transition-colors duration-200 hover:bg-ink/[0.07] disabled:opacity-35 disabled:hover:bg-transparent ${sm ? "h-9 w-9" : "h-10 w-10"}`;

  const step = (d: 1 | -1) => {
    const next = Math.min(max, Math.max(min, value + d));
    if (next === value) return;
    setDir(d);
    onChange(next);
  };

  return (
    <div role="group" aria-label={label} className={`inline-flex items-center rounded-full border border-line bg-cream/70 ${sm ? "p-0.5" : "p-1"}`}>
      <button type="button" className={btn} onClick={() => step(-1)} disabled={value <= min} aria-label="Decrease quantity" data-cursor="link">
        <MinusIcon width={sm ? 15 : 17} height={sm ? 15 : 17} />
      </button>
      <span className={`relative grid overflow-hidden tnum font-medium ${sm ? "h-6 w-6 text-sm" : "h-7 w-8"}`} aria-live="polite" aria-atomic="true">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.span
            key={value}
            custom={dir}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: ease.out }}
            className="col-start-1 row-start-1 grid place-items-center"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </span>
      <button type="button" className={btn} onClick={() => step(1)} disabled={value >= max} aria-label="Increase quantity" data-cursor="link">
        <PlusIcon width={sm ? 15 : 17} height={sm ? 15 : 17} />
      </button>
    </div>
  );
}
