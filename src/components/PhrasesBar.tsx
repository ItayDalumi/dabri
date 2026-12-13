import { Pencil } from 'lucide-react';
import type { Phrase } from '../store/phrasesStore';

interface Props {
  phrases: Phrase[];
  onPick: (p: Phrase) => void;
  onEdit: () => void;
}

export function PhrasesBar({ phrases, onPick, onEdit }: Props) {
  return (
    <nav aria-label="משפטים מהירים" className="relative">
      <ul className="no-scrollbar flex snap-x gap-2 overflow-x-auto px-3 py-1">
        <li className="shrink-0 snap-start">
          <button
            type="button"
            onClick={onEdit}
            aria-label="עריכת משפטים מהירים"
            className="grid size-12 place-items-center rounded-2xl border border-dashed border-line text-muted active:scale-95"
          >
            <Pencil aria-hidden size={20} />
          </button>
        </li>
        {phrases.map((p) => (
          <li key={p.id} className="shrink-0 snap-start">
            <button
              type="button"
              onClick={() => onPick(p)}
              className="h-12 max-w-[70vw] truncate rounded-2xl bg-surface-2 px-4 text-lg font-semibold text-fg active:scale-95"
            >
              {p.text}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
