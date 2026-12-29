import { motion, useMotionValue, useSpring } from "motion/react";
import { useRef, type ReactNode } from "react";
import { useFinePointerMotion } from "../../lib/media";
import { spring } from "../../lib/motion";

/** Gently pulls its child toward the pointer. Inert on touch and reduced motion. */
export function Magnetic({ children, strength = 0.28, className = "" }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const enabled = useFinePointerMotion();
  const x = useSpring(useMotionValue(0), spring.magnet);
  const y = useSpring(useMotionValue(0), spring.magnet);

  if (!enabled) return <span className={`inline-flex ${className}`}>{children}</span>;

  return (
    <motion.span
      ref={ref}
      className={`inline-flex ${className}`}
      style={{ x, y }}
      onPointerMove={(e) => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}
