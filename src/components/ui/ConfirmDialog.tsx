import { useId, useRef } from "react";
import { Dialog } from "./Dialog";

interface Props {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({ open, title, body, confirmLabel, onConfirm, onClose }: Props) {
  const titleId = useId();
  const bodyId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  return (
    <Dialog open={open} onClose={onClose} labelledBy={titleId} describedBy={bodyId} width="max-w-sm" initialFocus={cancelRef}>
      <div className="p-6">
        <h2 id={titleId} className="text-[24px] font-normal">
          {title}
        </h2>
        <p id={bodyId} className="mt-2 text-[15px] text-ink-soft">
          {body}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button ref={cancelRef} type="button" className="btn btn-quiet" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
