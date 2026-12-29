import { motion } from "motion/react";
import type { ReactNode } from "react";
import { dur, ease } from "../../lib/motion";

/** Calm fade-and-rise when the element scrolls into view (once). */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "section" | "header";
}) {
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: dur.reveal, ease: ease.out, delay }}
    >
      {children}
    </Comp>
  );
}
