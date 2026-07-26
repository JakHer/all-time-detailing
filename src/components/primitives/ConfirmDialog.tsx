import * as Dialog from '@radix-ui/react-dialog';

type ConfirmDialogProps = {
  title: string;
  description: string;
  confirmLabel: string;
  tone?: 'danger' | 'warning';
  onCancel: () => void;
  onConfirm: () => void;
};

export const ConfirmDialog = ({
  title,
  description,
  confirmLabel,
  tone = 'danger',
  onCancel,
  onConfirm,
}: ConfirmDialogProps) => {
  const confirmButtonClassName =
    tone === 'danger'
      ? 'border-rose-200 bg-rose-50 text-rose-800 hover:border-rose-300 hover:bg-rose-100'
      : 'border-accent-300/20 bg-accent-300/12 text-accent-700 hover:border-accent-300/30 hover:bg-accent-300/18';

  return (
    <Dialog.Root open onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-70 bg-ink/35 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-70 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 rounded-xl border border-ink/10 bg-paper p-6 shadow-[0_16px_48px_rgba(31,41,51,0.18)] md:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-700">
            Potwierdzenie akcji
          </p>
          <Dialog.Title className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-ink">
            {title}
          </Dialog.Title>
          <Dialog.Description className="mt-4 text-sm leading-7 text-stone-600">
            {description}
          </Dialog.Description>

          <div className="mt-8 flex flex-wrap justify-end gap-3">
            <Dialog.Close asChild>
              <button
                type="button"
                className="rounded-md border border-ink/10 bg-paper px-5 py-3 text-sm text-ink transition hover:border-ink/16 hover:bg-ink/10"
              >
                Wróć
              </button>
            </Dialog.Close>
            <button
              type="button"
              onClick={onConfirm}
              className={`rounded-md border px-5 py-3 text-sm font-semibold transition ${confirmButtonClassName}`}
            >
              {confirmLabel}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
