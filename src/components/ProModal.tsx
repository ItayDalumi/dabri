import { AudioLines, Cloud, Sparkles, Users } from 'lucide-react';
import { Sheet } from './Sheet';

const perks = [
  { icon: AudioLines, title: 'קול עברי טבעי', body: 'קולות AI שנשמעים כמו אדם אמיתי, לא כמו רובוט.' },
  { icon: Users, title: 'כמה דמויות קול', body: 'גבר, אישה, צעיר, מבוגר — בוחרים את הקול שמתאים לכם.' },
  { icon: Cloud, title: 'סנכרון בין מכשירים', body: 'המשפטים שלכם זמינים בטלפון, בטאבלט ובמחשב.' },
];

export function ProModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="דברי PRO">
      <div className="space-y-5">
        <p className="flex items-center gap-2 text-lg">
          <Sparkles aria-hidden className="shrink-0" size={22} />
          בקרוב: שדרוג לקול AI טבעי בעברית.
        </p>
        <ul className="space-y-3">
          {perks.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex gap-3 rounded-2xl bg-bg p-4">
              <Icon aria-hidden size={26} className="mt-0.5 shrink-0" />
              <div>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="text-muted">{body}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="text-muted">
          כל מה שיש היום נשאר חינמי לתמיד: כתיבה, היפוך מסך, מצב כהה, משפטים מהירים וקול המכשיר — גם בלי אינטרנט.
        </p>
        <button
          type="button"
          disabled
          className="h-12 w-full rounded-xl bg-accent text-lg font-bold text-on-accent opacity-50"
        >
          בקרוב
        </button>
      </div>
    </Sheet>
  );
}
