import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { phrases as actions, type Phrase } from '../store/phrasesStore';
import { Sheet } from './Sheet';

interface Props {
  open: boolean;
  onClose: () => void;
  phrases: Phrase[];
}

const small = 'grid size-11 shrink-0 place-items-center rounded-xl text-muted transition-transform active:scale-90 active:bg-surface-2 disabled:opacity-25';

export function PhrasesEditor({ open, onClose, phrases }: Props) {
  const [draft, setDraft] = useState('');

  const add = (e: FormEvent) => {
    e.preventDefault();
    actions.add(draft);
    setDraft('');
  };

  return (
    <Sheet open={open} onClose={onClose} title="משפטים מהירים">
      <form onSubmit={add} className="mb-5 space-y-2">
        <label htmlFor="new-phrase" className="block text-sm font-semibold text-muted">
          משפט חדש
        </label>
        <div className="flex gap-2">
          <input
            id="new-phrase"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="למשל: אפשר קפה הפוך?"
            className="h-12 min-w-0 flex-1 rounded-2xl border border-line bg-bg px-4 text-base placeholder:text-muted"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="flex h-12 items-center gap-1 rounded-2xl bg-accent px-4 text-base font-bold text-on-accent transition-colors disabled:bg-surface-2 disabled:text-muted"
          >
            <Plus aria-hidden size={20} />
            הוספה
          </button>
        </div>
        <p className="text-sm leading-relaxed text-muted">טיפ: משפט שנגמר ב־"…" רק ימולא במסך כדי שתוכלו להשלים אותו.</p>
      </form>

      {phrases.length === 0 && <p className="py-6 text-center text-muted">אין עדיין משפטים. הוסיפו את הראשון למעלה.</p>}

      <ol className="space-y-2">
        {phrases.map((p, i) => (
          <li key={p.id} className="flex items-center gap-0.5 rounded-2xl border border-line bg-bg p-1 ps-1.5">
            <input
              aria-label={`משפט ${i + 1}`}
              defaultValue={p.text}
              onBlur={(e) => {
                if (e.target.value.trim()) actions.update(p.id, e.target.value);
                else e.target.value = p.text;
              }}
              className="h-11 min-w-0 flex-1 rounded-xl bg-transparent px-2 text-base font-medium"
            />
            <button type="button" aria-label="הזזה למעלה" disabled={i === 0} onClick={() => actions.move(p.id, -1)} className={small}>
              <ChevronUp aria-hidden size={20} />
            </button>
            <button
              type="button"
              aria-label="הזזה למטה"
              disabled={i === phrases.length - 1}
              onClick={() => actions.move(p.id, 1)}
              className={small}
            >
              <ChevronDown aria-hidden size={20} />
            </button>
            <button type="button" aria-label={`מחיקת "${p.text}"`} onClick={() => actions.remove(p.id)} className={`${small} !text-danger`}>
              <Trash2 aria-hidden size={20} />
            </button>
          </li>
        ))}
      </ol>
    </Sheet>
  );
}
