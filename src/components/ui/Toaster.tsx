import { AnimatePresence, motion } from "motion/react";
import { createPortal } from "react-dom";
import { ease } from "../../lib/motion";
import { useUI } from "../../store/ui";
import { CheckIcon } from "./Icons";

export function Toaster() {
  const { toasts, dismissToast } = useUI();
  return createPortal(
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-5 z-[80] flex flex-col items-center gap-2 px-4">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.4, ease: ease.out }}
            // The toast body lets clicks through to the controls under it; only × takes clicks.
            className="pointer-events-none flex items-center gap-3 rounded-full bg-ink py-2.5 pl-3 pr-4 text-sm text-cream shadow-lift"
          >
            <span className="grid h-6 w-6 place-items-center rounded-full bg-accent">
              <CheckIcon width={14} height={14} />
            </span>
            <span>{t.message}</span>
            <button type="button" onClick={() => dismissToast(t.id)} className="pointer-events-auto ml-1 rounded-full px-1 text-cream/60 hover:text-cream" aria-label="Dismiss notification">
              ×
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>,
    document.body,
  );
}
