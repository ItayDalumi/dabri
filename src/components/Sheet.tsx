import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/** Bottom sheet on phones, centered panel on wide screens. Native <dialog> gives focus trap + Esc. */
export function Sheet({ open, onClose, title, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby={titleId}
      className="fixed inset-0 h-dvh w-full"
    >
      <div className="pointer-events-none flex h-full items-end justify-center sm:items-center sm:p-6">
        <div className="sheet-panel pointer-events-auto flex max-h-[90dvh] w-full flex-col rounded-t-[28px] border border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-soft sm:max-w-lg sm:rounded-[28px]">
          <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-line sm:hidden" aria-hidden />
          <header className="flex items-center justify-between gap-4 px-5 pt-3 pb-2">
            <h2 id={titleId} className="text-xl font-bold">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="סגירה"
              className="grid size-11 place-items-center rounded-full bg-surface-2 transition-transform active:scale-90"
            >
              <X aria-hidden size={22} />
            </button>
          </header>
          <div className="overflow-y-auto px-5 pt-2 pb-6">{children}</div>
        </div>
      </div>
    </dialog>
  );
}
