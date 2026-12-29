import { motion } from "motion/react";
import { useId, useRef } from "react";
import { useTheme } from "../../lib/theme";
import { spring } from "../../lib/motion";

const RAYS = Array.from({ length: 8 }, (_, i) => i * 45);

/** Glass sun/moon button. The icon morphs (rays retract, a mask carves the crescent). */
export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const ref = useRef<HTMLButtonElement>(null);
  const maskId = `tt-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const night = theme === "night";

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => toggle(ref.current)}
      className="glass grid h-10 w-10 shrink-0 place-items-center rounded-full"
      aria-label={night ? "Switch to day mode" : "Switch to night mode"}
      title={night ? "Day mode" : "Night mode"}
      data-theme-toggle
    >
      <motion.svg width="20" height="20" viewBox="0 0 24 24" aria-hidden initial={false} animate={{ rotate: night ? -30 : 0 }} transition={spring.soft}>
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <motion.circle r="6.5" fill="black" initial={false} animate={night ? { cx: 16.5, cy: 7.5 } : { cx: 30, cy: -6 }} transition={spring.soft} />
        </mask>
        <motion.circle cx="12" cy="12" fill="currentColor" mask={`url(#${maskId})`} initial={false} animate={{ r: night ? 8 : 4.6 }} transition={spring.soft} />
        <motion.g
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          initial={false}
          animate={{ opacity: night ? 0 : 1, scale: night ? 0.4 : 1, rotate: night ? 45 : 0 }}
          style={{ originX: "12px", originY: "12px" }}
          transition={spring.soft}
        >
          {RAYS.map((deg) => (
            <line key={deg} x1="12" y1="2.2" x2="12" y2="4.4" transform={`rotate(${deg} 12 12)`} />
          ))}
        </motion.g>
      </motion.svg>
    </button>
  );
}
