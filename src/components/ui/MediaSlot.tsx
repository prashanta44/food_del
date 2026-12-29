import { useRef, useState } from "react";
import { useInView, useLoopsAllowed } from "../../lib/media";
import type { DishImage, MediaLoop } from "../../types";
import { ambientFor, DishArt, type Ambient } from "./DishArt";

/**
 * A media slot for looping GIFs / cinemagraphs.
 *
 *  1. The poster (preset art or still image) always renders first — fast,
 *     and it is all that reduced-motion and Save-Data users ever get.
 *  2. If a `loop` is given, it is only requested once the slot is near the
 *     viewport, and fades in over the poster after it has actually loaded.
 *     GIFs use <img loading="lazy">; videos use muted, inline, preload="none".
 *  3. A lightweight procedural loop (steam / ember / sheen) can sit on top,
 *     and pauses whenever the slot is offscreen.
 *
 * Size the slot with an aspect-ratio class on the parent or via `className`.
 */
interface MediaSlotProps {
  poster: DishImage;
  loop?: MediaLoop;
  /** Procedural accent. "auto" picks one from the preset; null disables. */
  ambient?: Ambient | "auto" | null;
  /** Only animate the ambient layer while the parent .group is hovered. */
  ambientOnHover?: boolean;
  alt?: string;
  className?: string;
}

export function MediaSlot({ poster, loop, ambient = "auto", ambientOnHover, alt, className = "" }: MediaSlotProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const allowed = useLoopsAllowed();
  const [loaded, setLoaded] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  const kind = ambient === "auto" ? ambientFor(poster) : ambient;
  const wantLoop = !!loop && allowed && failed !== loop.src;
  // Once requested we keep the element mounted (no re-download on scroll back).
  const [requested, setRequested] = useState(false);
  if (wantLoop && inView && !requested) setRequested(true);
  const showLoop = wantLoop && requested;
  const loopVisible = showLoop && loaded === loop?.src;

  return (
    <div ref={ref} data-inview={inView} className={`relative h-full w-full overflow-hidden ${className}`} role={alt ? "img" : undefined} aria-label={alt}>
      <DishArt image={poster} />

      {showLoop && loop && (
        <div className={`absolute inset-0 transition-opacity duration-700 ease-out-soft ${loopVisible ? "opacity-100" : "opacity-0"}`} aria-hidden>
          {loop.kind === "gif" ? (
            <img
              src={loop.src}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
              onLoad={() => setLoaded(loop.src)}
              onError={() => setFailed(loop.src)}
            />
          ) : (
            <video
              src={loop.src}
              className="h-full w-full object-cover"
              muted
              loop
              playsInline
              autoPlay
              preload="none"
              onLoadedData={() => setLoaded(loop.src)}
              onError={() => setFailed(loop.src)}
            />
          )}
        </div>
      )}

      {kind && !loopVisible && <AmbientLayer kind={kind} onHover={ambientOnHover} />}
    </div>
  );
}

const STEAM = [
  { left: "30%", delay: "0s", dur: "5.8s", drift: "-8%" },
  { left: "46%", delay: "1.6s", dur: "6.4s", drift: "6%" },
  { left: "58%", delay: "3.1s", dur: "5.2s", drift: "-4%" },
];

export function AmbientLayer({ kind, onHover }: { kind: Ambient; onHover?: boolean }) {
  return (
    <div className={`pointer-events-none absolute inset-0 ${onHover ? "ambient-on-hover" : ""}`} aria-hidden>
      <div className="ambient-layer absolute inset-0">
        {kind === "steam" && (
          <div className="ambient-steam absolute inset-0">
            {STEAM.map((s) => (
              <span key={s.left} style={{ left: s.left, ["--delay" as string]: s.delay, ["--dur" as string]: s.dur, ["--drift" as string]: s.drift }} />
            ))}
          </div>
        )}
        {kind === "ember" && <div className="ambient-ember" />}
        {kind === "sheen" && <div className="ambient-sheen" />}
      </div>
    </div>
  );
}
