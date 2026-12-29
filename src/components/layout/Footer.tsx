import { BRAND } from "../../data/seed";
import { useUI } from "../../store/ui";
import { BrandMark, ClockIcon, PinIcon } from "../ui/Icons";
import { Reveal } from "../ui/Reveal";

export function Footer() {
  const { go } = useUI();
  return (
    <footer id="delivery" data-cursor-zone className="scroll-mt-24 border-t border-line bg-paper-2/60">
      <div className="container-page grid gap-10 py-14 md:grid-cols-12 md:items-center">
        <Reveal className="md:col-span-5">
          <div className="flex items-center gap-2.5">
            <BrandMark />
            <span className="font-display text-xl">
              Saanjh<span className="text-accent">.</span>
            </span>
          </div>
          <p className="mt-4 max-w-xs font-display text-[24px] leading-[1.25]">Fired at dusk. At your door in {BRAND.eta}.</p>
        </Reveal>

        <Reveal className="md:col-span-4" delay={0.08}>
          <ul className="space-y-3 text-[15px] text-ink-soft">
            <li className="flex items-center gap-2.5">
              <ClockIcon className="shrink-0 text-accent" width={18} height={18} />
              {BRAND.hours}
            </li>
            <li className="flex items-center gap-2.5">
              <PinIcon className="shrink-0 text-accent" width={18} height={18} />
              {BRAND.address} · {BRAND.radius} radius
            </li>
          </ul>
        </Reveal>

        <Reveal className="flex flex-wrap gap-2 md:col-span-3 md:justify-end" delay={0.16}>
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => go("orders")}>
            Order history
          </button>
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => go("admin")}>
            Kitchen workspace
          </button>
        </Reveal>
      </div>
      <div className="container-page flex flex-col justify-between gap-2 border-t border-line py-5 text-[13px] text-ink-faint sm:flex-row">
        <span>© 2026 Saanjh — a fictional kitchen. Demo storefront, no real charges.</span>
        <span>Free delivery over ₹1,200</span>
      </div>
    </footer>
  );
}
