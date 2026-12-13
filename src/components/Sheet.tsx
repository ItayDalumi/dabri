import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/** Bottom sheet on phones, centered panel on wide screens. Native <dialog> gives focus trap + Esc. */
export function Sheet({ open, onClose, title, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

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
      aria-labelledby="sheet-title"
      className="fixed inset-0 h-dvh w-full"
    >
      <div className="pointer-events-none flex h-full items-end justify-center sm:items-center">
        <div className="sheet-panel pointer-events-auto flex max-h-[88dvh] w-full flex-col rounded-t-3xl border border-line bg-surface pb-[env(safe-area-inset-bottom)] sm:max-w-lg sm:rounded-3xl">
          <header className="flex items-center justify-between gap-4 px-5 pt-4 pb-2">
            <h2 id="sheet-title" className="text-xl font-extrabold">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="סגירה"
              className="grid size-12 place-items-center rounded-full bg-surface-2 active:scale-95"
            >
              <X aria-hidden size={24} />
            </button>
          </header>
          <div className="overflow-y-auto px-5 pt-2 pb-6">{children}</div>
        </div>
      </div>
    </dialog>
  );
}
