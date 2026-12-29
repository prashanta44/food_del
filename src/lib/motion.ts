/**
 * Motion tokens. Mirrors the CSS custom properties in index.css so CSS
 * transitions and Motion animations share one vocabulary.
 */
export const ease = {
  /** Long, soft deceleration — entrances, reveals. */
  out: [0.22, 1, 0.36, 1],
  /** Symmetric and unhurried — view switches, crossfades. */
  inOut: [0.65, 0, 0.35, 1],
  /** iOS-like sheet curve — drawers and slide-overs. */
  drawer: [0.32, 0.72, 0, 1],
} as const;

export const dur = {
  fast: 0.22,
  base: 0.45,
  slow: 0.7,
  reveal: 0.9,
} as const;

export const spring = {
  pill: { type: "spring", stiffness: 380, damping: 34, mass: 0.9 },
  soft: { type: "spring", stiffness: 240, damping: 28 },
  magnet: { stiffness: 170, damping: 15, mass: 0.35 },
} as const;
