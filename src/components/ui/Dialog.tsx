import { AnimatePresence, motion } from "motion/react";
import { useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useFocusTrap, useOverlayLock } from "../../lib/a11y";
import { dur, ease } from "../../lib/motion";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  describedBy?: string;
  variant?: "modal" | "drawer";
  /** Tailwind max-width class for the panel. */
  width?: string;
  initialFocus?: RefObject<HTMLElement | null>;
  children: ReactNode;
}

/**
 * Accessible modal / slide-over. Portaled to <body>, traps focus, closes on
 * Escape and backdrop click, locks scroll and marks the app root inert.
 */
export function Dialog({ open, ...rest }: DialogProps) {
  return createPortal(<AnimatePresence>{open && <DialogPanel {...rest} />}</AnimatePresence>, document.body);
}

function DialogPanel({
  onClose,
  labelledBy,
  describedBy,
  variant = "modal",
  width,
  initialFocus,
  children,
}: Omit<DialogProps, "open">) {
  const panelRef = useRef<HTMLDivElement>(null);
  // Order matters: effect cleanups run in declaration order, so the root must
  // lose `inert` (lock cleanup) before focus is restored to the opener.
  useOverlayLock();
  useFocusTrap(panelRef, onClose, initialFocus);

  const drawer = variant === "drawer";

  return (
    <div className={`fixed inset-0 z-50 flex ${drawer ? "justify-end" : "items-end justify-center sm:items-center sm:p-6"}`}>
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-scrim/45 backdrop-blur-[3px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: dur.base, ease: ease.inOut }}
        onClick={onClose}
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        tabIndex={-1}
        className={
          drawer
            ? `relative flex h-full w-full ${width ?? "max-w-[460px]"} flex-col bg-paper shadow-drawer outline-none`
            : `relative flex max-h-[92dvh] w-full ${width ?? "max-w-lg"} flex-col overflow-hidden rounded-t-[28px] bg-paper shadow-drawer outline-none sm:rounded-[28px]`
        }
        initial={drawer ? { x: "100%" } : { opacity: 0, y: 28, scale: 0.98 }}
        animate={drawer ? { x: 0 } : { opacity: 1, y: 0, scale: 1 }}
        exit={drawer ? { x: "100%" } : { opacity: 0, y: 20, scale: 0.98 }}
        transition={{ duration: drawer ? 0.55 : dur.base, ease: drawer ? ease.drawer : ease.out }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function DialogClose({ onClick, label = "Close" }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="icon-btn">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden>
        <path d="M6 6l12 12M18 6 6 18" />
      </svg>
    </button>
  );
}
