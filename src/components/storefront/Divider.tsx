import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

/** Rangoli-like ornament that turns with scroll, flanked by lines that draw outward. */
export function Divider() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-90, 90]);
  const lineScale = useTransform(scrollYProgress, [0.1, 0.45], [0, 1]);

  return (
    <div ref={ref} aria-hidden className="container-page flex items-center gap-5 py-6">
      <motion.span style={{ scaleX: lineScale }} className="h-px flex-1 origin-right bg-line" />
      <motion.svg style={{ rotate }} width="44" height="44" viewBox="0 0 44 44" className="shrink-0 text-accent">
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse key={i} cx="22" cy="10" rx="4" ry="9" fill="none" stroke="currentColor" strokeWidth="1.2" transform={`rotate(${i * 45} 22 22)`} />
        ))}
        <circle cx="22" cy="22" r="4" fill="var(--color-saffron)" />
        <circle cx="22" cy="22" r="20" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="1 3" />
      </motion.svg>
      <motion.span style={{ scaleX: lineScale }} className="h-px flex-1 origin-left bg-line" />
    </div>
  );
}
