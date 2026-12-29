const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** Format paise as rupees, e.g. 54000 → "₹540". */
export const money = (paise: number) => currency.format(paise / 100);

const clockFmt = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
const dayFmt = new Intl.DateTimeFormat("en-IN", { month: "short", day: "numeric" });

export const clock = (ts: number) => clockFmt.format(ts);

export function isToday(ts: number, now = Date.now()) {
  return new Date(ts).toDateString() === new Date(now).toDateString();
}

export function timeAgo(ts: number, now = Date.now()) {
  const m = Math.round((now - ts) / 60_000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24 && isToday(ts, now)) return `${h} hr ${m % 60 ? `${m % 60} min ` : ""}ago`;
  return `${dayFmt.format(ts)}, ${clock(ts)}`;
}

/** "1 item" / "2 items"; words ending in s, x, z, ch or sh take "es" ("2 dishes"). */
export const plural = (n: number, word: string) =>
  `${n} ${word}${n === 1 ? "" : /(s|x|z|ch|sh)$/i.test(word) ? "es" : "s"}`;
