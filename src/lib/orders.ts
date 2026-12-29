import type { LineOptions, OrderStatus } from "../types";

export const PIPELINE: OrderStatus[] = ["received", "preparing", "out", "delivered"];

export const STATUS_META: Record<OrderStatus, { label: string; tone: string; dot: string }> = {
  received: { label: "Received", tone: "bg-chili-soft text-chili", dot: "bg-chili" },
  preparing: { label: "Preparing", tone: "bg-accent-soft text-accent-deep", dot: "bg-accent" },
  out: { label: "Out for delivery", tone: "bg-leaf-soft text-leaf", dot: "bg-leaf" },
  delivered: { label: "Delivered", tone: "bg-stone/70 text-ink-soft", dot: "bg-ink-soft" },
  cancelled: { label: "Cancelled", tone: "bg-ink/[0.07] text-ink-faint line-through decoration-1", dot: "bg-ink-faint" },
};

export const ACTIVE_STATUSES: OrderStatus[] = ["received", "preparing", "out"];

export function nextStatus(s: OrderStatus): OrderStatus | null {
  const i = PIPELINE.indexOf(s);
  return i >= 0 && i < PIPELINE.length - 1 ? PIPELINE[i + 1] : null;
}

export const ADVANCE_LABEL: Partial<Record<OrderStatus, string>> = {
  received: "Start preparing",
  preparing: "Send out for delivery",
  out: "Mark delivered",
};

export function describeOptions(o: LineOptions) {
  const parts: string[] = [];
  if (o.spice) parts.push(`${o.spice[0].toUpperCase()}${o.spice.slice(1)} heat`);
  if (o.cutlery) parts.push("Cutlery");
  if (o.note) parts.push(`“${o.note}”`);
  return parts.join(" · ");
}
