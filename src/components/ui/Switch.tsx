import { motion } from "motion/react";
import { spring } from "../../lib/motion";

interface Props {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  /** Hide the visible label (still announced). */
  hideLabel?: boolean;
  id?: string;
}

export function Switch({ checked, onChange, label, hideLabel, id }: Props) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group inline-flex items-center gap-3 text-sm"
    >
      <span className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-300 ${checked ? "bg-leaf" : "bg-stone"}`}>
        <motion.span
          layout
          transition={spring.pill}
          className={`h-5 w-5 rounded-full bg-cream shadow-sm ${checked ? "ml-auto" : ""}`}
        />
      </span>
      <span className={hideLabel ? "sr-only" : "text-ink-soft"}>{label}</span>
    </button>
  );
}
