import { useRef, type ReactNode } from "react";
import { useOverlayFocusTrap } from "./useOverlayFocusTrap";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = "确认",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLElement>(null);
  useOverlayFocusTrap(open, dialogRef, onCancel);
  if (!open) return null;
  return (
    <div className="dialog-backdrop">
      <section
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        className="confirm-dialog"
        tabIndex={-1}
      >
        <h2>{title}</h2>
        <div className="confirm-dialog__body">{children}</div>
        <footer>
          <button
            className="confirm-dialog__cancel"
            type="button"
            onClick={onCancel}
          >
            取消
          </button>
          <button
            className="confirm-dialog__confirm"
            type="button"
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </footer>
      </section>
    </div>
  );
}
