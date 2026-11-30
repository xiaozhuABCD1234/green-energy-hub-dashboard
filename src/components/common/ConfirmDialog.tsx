import { useEffect, useRef, type ReactNode } from 'react';
import { AlertDialog } from 'radix-ui';
import { cn } from '../../utils/cn';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** 确认对话框：role=alertdialog；确认动作由调用方决定何时关闭（演示流程带异步延迟）。 */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = '确认',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }, [open]);

  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onCancel();
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="dialog-backdrop fixed inset-0 z-[60] flex bg-[rgba(2,8,20,0.62)]" />
        <AlertDialog.Content
          aria-label={title}
          onCloseAutoFocus={(event) => {
            // 触发元素可能在 Root 之外（受控用法），恢复到打开前的焦点元素。
            event.preventDefault();
            previousFocusRef.current?.focus();
          }}
          className={cn(
            'confirm-dialog m-auto h-max w-[min(420px,calc(100vw-32px))] rounded-md border border-border bg-surface p-5',
            'text-text shadow-panel',
          )}
        >
          <AlertDialog.Title className="m-0 text-[18px] text-text">{title}</AlertDialog.Title>
          <div className="confirm-dialog__body text-[13px] leading-[1.65] text-text">{children}</div>
          <footer className="mt-4 flex justify-end gap-2">
            <AlertDialog.Cancel
              className={cn(
                'confirm-dialog__cancel inline-flex min-h-[36px] items-center rounded-sm border border-border bg-surface',
                'px-3 py-[7px] text-[13px] text-text-secondary',
              )}
            >
              取消
            </AlertDialog.Cancel>
            <button
              type="button"
              className={cn(
                'confirm-dialog__confirm inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-sm',
                'border border-primary-strong bg-primary-strong px-[13px] py-[7px] font-semibold text-white',
              )}
              onClick={onConfirm}
            >
              {confirmLabel}
            </button>
          </footer>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
