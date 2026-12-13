import { PencilLine } from 'lucide-react';
import type { Phrase } from '../store/phrasesStore';

interface Props {
  phrases: Phrase[];
  onPick: (p: Phrase) => void;
  onEdit: () => void;
}

export function PhrasesBar({ phrases, onPick, onEdit }: Props) {
  return (
    <nav aria-label="משפטים מהירים">
      <ul className="no-scrollbar fade-x flex snap-x scroll-px-3 gap-2 overflow-x-auto px-3 py-1">
        <li className="shrink-0 snap-start">
          <button
            type="button"
            onClick={onEdit}
            className="flex h-11 items-center gap-1.5 rounded-full border border-dashed border-line px-3.5 text-[15px] font-medium text-muted transition-transform active:scale-95"
          >
            <PencilLine aria-hidden size={18} />
            עריכה
          </button>
        </li>
        {phrases.map((p) => (
          <li key={p.id} className="shrink-0 snap-start">
            <button
              type="button"
              onClick={() => onPick(p)}
              title={p.text}
              className="h-11 max-w-[75vw] truncate rounded-full border border-line bg-surface px-4 text-[15px] font-medium text-fg transition-[transform,background-color] duration-150 active:scale-95 active:bg-surface-2 sm:max-w-sm"
            >
              {p.text}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
