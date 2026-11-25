import { useEffect, useRef, type PropsWithChildren } from 'react';
import { Dialog } from 'radix-ui';
import { cn } from '../../utils/cn';

interface DrawerProps extends PropsWithChildren {
  open: boolean;
  title: string;
  onClose: () => void;
  /** 覆盖内容宽度/阴影等（如边缘页 470px 变体）。 */
  contentClassName?: string;
  /** 头部附加样式（如表面色抬头）。 */
  headerClassName?: string;
}

/**
 * 侧滑抽屉：焦点圈、Esc 关闭由 Radix Dialog 管理。
 * 触发元素可能在 Dialog.Root 之外（受控用法），因此记录打开前的焦点元素，
 * 关闭时手动恢复，而不是依赖 Radix 默认的 Trigger 回焦。
 */
export function Drawer({ open, title, onClose, children, contentClassName, headerClassName }: DrawerProps) {
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }, [open]);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="drawer-backdrop fixed inset-0 z-50 bg-[rgba(23,28,25,0.28)]" />
        <Dialog.Content
          aria-label={title}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            previousFocusRef.current?.focus();
          }}
          className={cn(
            'drawer fixed inset-y-0 right-0 z-50 flex min-h-full w-[min(480px,100vw)] flex-col bg-surface',
            'border-l border-border shadow-[-8px_0_24px_rgba(23,36,29,0.08)]',
            contentClassName,
          )}
        >
          <header
            className={cn(
              'drawer__header flex min-h-[64px] shrink-0 items-center justify-between gap-3 border-b border-border px-5',
              headerClassName,
            )}
          >
            <Dialog.Title className="m-0 text-[18px] text-text">{title}</Dialog.Title>
            <Dialog.Close
              className="drawer__close inline-flex min-h-[36px] items-center rounded-sm border border-border bg-white px-3 py-[7px] text-[13px] text-text-secondary"
              aria-label={`关闭${title}`}
            >
              关闭
            </Dialog.Close>
          </header>
          <div className="drawer__content min-h-0 flex-1 overflow-auto p-5">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
