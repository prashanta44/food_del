import { useReducedMotion } from "motion/react";
import { useEffect } from "react";
import { useUI } from "../../store/ui";
import { Divider } from "./Divider";
import { Hero } from "./Hero";
import { MenuSection } from "./MenuSection";
import { PrepStory } from "./PrepStory";

export function Storefront() {
  const { pendingAnchor, consumeAnchor } = useUI();
  const reduced = useReducedMotion();

  // Scroll to an anchor requested via ui.go("store", anchor) once this view is mounted.
  useEffect(() => {
    if (!pendingAnchor) return;
    const t = window.setTimeout(() => {
      document.getElementById(pendingAnchor)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      consumeAnchor();
    }, 60);
    return () => window.clearTimeout(t);
  }, [pendingAnchor, consumeAnchor, reduced]);

  return (
    <div data-cursor-zone>
      <Hero />
      <Divider />
      <PrepStory />
      <Divider />
      <MenuSection />
    </div>
  );
}
