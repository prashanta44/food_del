import { DIETARY } from "../../data/seed";
import type { DietaryTag } from "../../types";
import { FlameIcon, GrainIcon, LeafIcon } from "./Icons";

const ICON = { veg: LeafIcon, spicy: FlameIcon, gf: GrainIcon };
const TONE: Record<DietaryTag, string> = {
  veg: "bg-leaf-soft text-leaf",
  spicy: "bg-chili-soft text-chili",
  gf: "bg-stone/70 text-ink-soft",
};

export function TagPill({ tag, compact }: { tag: DietaryTag; compact?: boolean }) {
  const meta = DIETARY.find((d) => d.id === tag)!;
  const Icon = ICON[tag];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium uppercase tracking-[0.08em] ${TONE[tag]}`} title={meta.label}>
      <Icon width={12} height={12} />
      {compact ? meta.short : meta.label}
    </span>
  );
}

export function DemoBadge({ children = "Demo", tone = "ink" }: { children?: string; tone?: "ink" | "accent" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
        tone === "accent" ? "border-accent/40 text-accent" : "border-ink/20 text-ink-soft"
      }`}
    >
      {children}
    </span>
  );
}
