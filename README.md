# Saanjh — tandoor & dum kitchen (demo storefront)

A fictional single-vendor Indian kitchen in Bandra: an editorial storefront with a Day/Night theme,
a working ordering flow, and a role-gated kitchen workspace. **Everything is a demo**: auth, orders
and payments are simulated and live in `localStorage`. No real charges are ever made.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build
```

**Stack:** Vite · React 19 · TypeScript (strict) · Tailwind CSS v4 (CSS-first `@theme`) · Motion (`motion/react`).
Dish imagery is procedural SVG (`DishArt`), and any dish can take an image/GIF URL, an upload, or a motion loop.

## Day / Night tokens

All colours are CSS variables in `src/index.css`. `@theme` holds **Day** and
`html[data-theme="night"]` overrides the same names, so every Tailwind utility flips with no
`dark:` variants.

| Token | Day (sandstone) | Night (obsidian) |
| --- | --- | --- |
| `paper` / `paper-2` | `#f3ecdf` ivory sandstone | `#14110e` espresso-black |
| `cream` (raised surface / text on ink) | `#fbf6ec` | `#221c16` |
| `ink` | `#1f1b17` charcoal | `#f1e6d3` cream |
| `accent` / `accent-deep` | `#8a5a16` aged brass | `#e0b05a` ghee-gold |
| `saffron`, `leaf`, `chili` | muted saffron, curry leaf, chili | lifted for dark surfaces |

`cream` is the inverse of `ink`. On gold Night buttons it becomes dark text, giving **8.45:1** on
`btn-primary` and the bag button (measured). The hero ambient glow and vignette use separate
`--ambient-*` variables, so Night warms the light around the plate without dimming the dish art.

## Glass buttons

`.glass`, `.btn-quiet`, `.glass-accent` and `.btn-primary` share four parts:

- a translucent fill plus `backdrop-filter: blur() saturate()`;
- a translucent border with an inset 1px top rim (the specular edge);
- `::before`, a soft spot that follows the pointer (`--mx`/`--my`, set by one delegated listener in `src/lib/glass.ts`, fine pointers only);
- `::after`, a diagonal sheen that sweeps on hover.

`overflow: hidden` keeps both inside the pill. Hover effects sit behind `@media (hover:hover)`, so
touch screens never get stuck in a hover state.

## Theme transition (`src/lib/theme.tsx`)

1. **View Transitions API (Chromium):** `document.startViewTransition` with a `flushSync` commit,
   then `clip-path: circle()` grows from the toggle's centre (760 ms).
2. **Fallback (no VT):** a full-screen cover in the destination colour, with a radial bloom at the
   toggle. Only its **opacity** animates, and the theme swaps while the cover is opaque. Earlier
   versions transitioned colours on every element, which caused a ~1.6 s long task with the SVG art.
   The cover keeps the slowest frame near 100 ms.
3. **Reduced motion:** instant swap.

An inline script in `index.html` applies the saved theme before first paint, so there is no flash.

## Media slots (`src/components/ui/MediaSlot.tsx`)

- The static poster (SVG or image) is always rendered first, inside an aspect-locked box.
- The loop (`{src, kind: "gif" | "video"}`) is requested only once the slot is within 200px of the viewport. It fades in after load.
- Loops are skipped under `prefers-reduced-motion` and Save-Data.
- Menu cards never load loops; only the hero and the dish drawer do.
- Procedural steam, ember and sheen layers pause offscreen.

## Roles & data

Guest / Demo User / Demo Admin come from the top-bar switcher. Admins get KPIs, menu CRUD and an
orders pipeline. Menu CRUD covers the tasting note (≤ 6 words), ingredients, image/GIF URL or
upload, optional loop URL and the sold-out toggle. The pipeline runs Received → Preparing → Out →
Delivered. **Reset demo data** restores the seed (`src/data/seed.ts`). Prices are stored in paise.

## Backend migration notes

To move to a real backend, swap `src/store/store.tsx` reducers for API calls: menu → `GET/PUT /menu`,
orders → `POST /orders` plus websocket status updates. Put real auth (sessions/OIDC) and a payment
provider behind the server. Keep prices in paise and compute totals on the server.
