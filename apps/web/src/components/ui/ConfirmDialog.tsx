import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AlertTriangle } from 'lucide-react';

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-apex-navy/55 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[95] w-[min(92vw,420px)] -translate-x-1/2 -translate-y-1/2 rounded-[1.75rem] border border-slate-200/80 bg-white p-6 text-apex-navy shadow-2xl dark:border-slate-700 dark:bg-[#081e34] dark:text-slate-100">
          <div className="flex items-start gap-3">
            <div
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl apex-clay-icon ${
                destructive
                  ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                  : 'bg-apex-wash text-apex-blue dark:bg-apex-blue/30 dark:text-apex-teal'
              }`}
            >
              <AlertTriangle size={18} />
            </div>
            <div>
              <Dialog.Title className="font-display text-lg font-semibold">{title}</Dialog.Title>
              <Dialog.Description className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                {description}
              </Dialog.Description>
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Dialog.Close asChild>
              <button type="button" className="apex-btn-ghost px-4 py-2 text-xs">
                {cancelLabel}
              </button>
            </Dialog.Close>
            <button
              type="button"
              onClick={() => {
                onConfirm();
                onOpenChange(false);
              }}
              className={`apex-pill-btn px-5 py-2 text-xs ${
                destructive
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'apex-btn-primary'
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
