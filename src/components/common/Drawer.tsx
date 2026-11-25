import { useRef, type PropsWithChildren } from "react";
import { useOverlayFocusTrap } from "./useOverlayFocusTrap";

interface DrawerProps extends PropsWithChildren {
  open: boolean;
  title: string;
  onClose: () => void;
}
export function Drawer({ open, title, onClose, children }: DrawerProps) {
  const drawerRef = useRef<HTMLElement>(null);
  useOverlayFocusTrap(open, drawerRef, onClose);
  if (!open) return null;
  return (
    <div className="drawer-backdrop">
      <aside
        ref={drawerRef}
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        <header className="drawer__header">
          <h2>{title}</h2>
          <button
            className="drawer__close"
            type="button"
            aria-label={`关闭${title}`}
            onClick={onClose}
          >
            关闭
          </button>
        </header>
        <div className="drawer__content">{children}</div>
      </aside>
    </div>
  );
}
