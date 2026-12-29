import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, useState } from "react";
import { PREP_STAGES } from "../../data/seed";
import { useMediaQuery } from "../../lib/media";

import { MediaSlot } from "../ui/MediaSlot";
import { Reveal } from "../ui/Reveal";

type Stage = (typeof PREP_STAGES)[number];

/**
 * Prep story: Marinate → Tandoor & dum → Dispatch.
 * Desktop: the section pins for ~3 screens and scroll progress drives the
 * stage. Mobile and reduced motion: a simple stacked strip, no pinning.
 */
export function PrepStory() {
  const desktop = useMediaQuery("(min-width: 768px)");
  const reduced = useReducedMotion();
  return desktop && !reduced ? <PinnedStory /> : <StackedStory />;
}

function Heading() {
  return (
    <div>
      <p className="eyebrow">The kitchen</p>
      <h2 id="kitchen-title" className="mt-3 text-[clamp(2rem,3.6vw,3rem)] font-light leading-[1.05]">
        Three stages, <em className="text-accent">one evening.</em>
      </h2>
    </div>
  );
}

function PinnedStory() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(PREP_STAGES.length - 1, Math.max(0, Math.floor(v * PREP_STAGES.length)))));
  const progress = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const plateRotate = useTransform(scrollYProgress, [0, 1], [-20, 40]);

  return (
    <section id="kitchen" ref={ref} aria-labelledby="kitchen-title" className="relative h-[300vh] scroll-mt-0">
      <div className="sticky top-0 flex h-[100dvh] items-center overflow-hidden">
        <div className="container-page grid items-center gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Heading />
            <ol className="relative mt-10 space-y-2 pl-8">
              {/* progress rail */}
              <span aria-hidden className="absolute bottom-3 left-[11px] top-3 w-px bg-line" />
              <motion.span aria-hidden style={{ scaleY: progress }} className="absolute bottom-3 left-[11px] top-3 w-px origin-top bg-accent" />
              {PREP_STAGES.map((s, i) => (
                <li key={s.id} aria-current={i === active ? "step" : undefined} className="relative flex items-center gap-4 py-3">
                  <span
                    aria-hidden
                    className={`absolute -left-8 top-1/2 grid h-[23px] w-[23px] -translate-y-1/2 place-items-center rounded-full border transition-colors duration-500 ${
                      i <= active ? "border-accent bg-accent" : "border-line bg-paper"
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${i <= active ? "bg-cream" : "bg-line"}`} />
                  </span>
                  <span className={`h-14 w-14 shrink-0 overflow-hidden rounded-2xl transition-all duration-500 ease-out-soft ${i === active ? "scale-100 opacity-100 shadow-card" : "scale-90 opacity-50"}`}>
                    <MediaSlot poster={{ kind: "preset", preset: s.art }} ambient={null} />
                  </span>
                  <span>
                    <span className="block font-display text-[13px] text-accent tnum">{s.n}</span>
                    <span className={`block font-display text-[22px] leading-tight transition-colors duration-500 ${i === active ? "text-ink" : "text-ink-faint"}`}>{s.title}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="relative md:col-span-7">
            <div className="relative mx-auto aspect-square w-full max-w-[520px]">
              {PREP_STAGES.map((s, i) => (
                <StageVisual key={s.id} stage={s} index={i} progress={scrollYProgress} rotate={plateRotate} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StageVisual({ stage, index, progress, rotate }: { stage: Stage; index: number; progress: MotionValue<number>; rotate: MotionValue<number> }) {
  const n = PREP_STAGES.length;
  const a = index / n;
  const b = (index + 1) / n;
  const fade = 0.06;
  const opacity = useTransform(
    progress,
    index === 0 ? [0, b - fade, b] : index === n - 1 ? [a - fade, a, 1] : [a - fade, a, b - fade, b],
    index === 0 ? [1, 1, 0] : index === n - 1 ? [0, 1, 1] : [0, 1, 1, 0],
  );
  const scale = useTransform(progress, [a - fade, a + 0.1, b], [0.9, 1, 1.04]);
  const captionY = useTransform(progress, [a - fade, a + 0.08], [24, 0]);

  return (
    <motion.figure style={{ opacity }} className="absolute inset-0">
      <motion.div style={{ scale, rotate }} className="absolute inset-[4%] overflow-hidden rounded-full shadow-lift">
        <MediaSlot poster={{ kind: "preset", preset: stage.art }} ambient={stage.ambient} alt={stage.title} />
      </motion.div>
      <motion.figcaption style={{ y: captionY }} className="glass absolute bottom-[4%] left-1/2 -translate-x-1/2 rounded-full px-5 py-2.5 text-[14px] whitespace-nowrap">
        <span className="font-semibold">{stage.title}</span>
        <span className="text-ink-soft"> · {stage.caption}</span>
      </motion.figcaption>
    </motion.figure>
  );
}

function StackedStory() {
  return (
    <section id="kitchen" aria-labelledby="kitchen-title" className="scroll-mt-20 py-16">
      <div className="container-page">
        <Heading />
        <ol className="mt-8 grid gap-4 sm:grid-cols-3">
          {PREP_STAGES.map((s, i) => (
            <Reveal key={s.id} as="li" delay={i * 0.08}>
              <figure className="overflow-hidden rounded-[24px] border border-line/70 bg-cream/60">
                <div className="aspect-[4/3]">
                  <MediaSlot poster={{ kind: "preset", preset: s.art }} ambient={s.ambient} alt={s.title} />
                </div>
                <figcaption className="flex items-baseline gap-3 px-4 py-3">
                  <span className="font-display text-[13px] text-accent tnum">{s.n}</span>
                  <span>
                    <span className="block font-display text-[19px] leading-tight">{s.title}</span>
                    <span className="block text-[13px] text-ink-faint">{s.caption}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

