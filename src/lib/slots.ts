import { clock } from "./format";

export interface Slot {
  id: string;
  label: string;
  detail: string;
}

const HALF_HOUR = 30 * 60_000;

/** "As soon as possible" plus the next three half-hour windows, starting about an hour out. */
export function buildSlots(now = Date.now()): Slot[] {
  const first = Math.ceil((now + 60 * 60_000) / HALF_HOUR) * HALF_HOUR;
  const windows = [0, 1, 2].map((i) => {
    const start = first + i * HALF_HOUR;
    const end = start + HALF_HOUR;
    const label = `Today · ${clock(start)} – ${clock(end)}`;
    return { id: `w-${start}`, label, detail: "Scheduled" };
  });
  return [{ id: "asap", label: "As soon as possible", detail: "35–45 min" }, ...windows];
}
