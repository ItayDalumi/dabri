import { X } from 'lucide-react';

/** Shown when the device has no Hebrew TTS voice installed. */
export function NoHebrewVoiceBanner({ onDismiss }: { onDismiss: () => void }) {
  const ua = navigator.userAgent;
  const isApple = /iPhone|iPad|Macintosh/.test(ua);
  const isAndroid = /Android/.test(ua);
  const how = isApple
    ? 'הגדרות ← נגישות ← תוכן מוקרא ← קולות ← עברית ← כרמית.'
    : isAndroid
      ? 'הגדרות ← נגישות ← המרת טקסט לדיבור ← מנוע Google ← התקנת נתוני קול ← עברית.'
      : 'התקינו קול עברי בהגדרות הדיבור של מערכת ההפעלה, או פתחו את האפליקציה ב־Chrome / Edge.';

  return (
    <div role="status" className="mx-3 mt-2 flex items-start gap-2 rounded-2xl border border-line bg-surface p-3">
      <p className="flex-1 text-sm leading-relaxed">
        <strong className="block text-base">לא נמצא קול עברי במכשיר</strong>
        ההקראה תעבוד בקול אחר עד שתתקינו: {how}
      </p>
      <button type="button" onClick={onDismiss} aria-label="סגירת ההודעה" className="grid size-11 shrink-0 place-items-center rounded-full">
        <X aria-hidden size={20} />
      </button>
    </div>
  );
}
