import { Info, X } from 'lucide-react';
import { voiceInstallSteps } from '../lib/platform';

/** Shown when the device has no Hebrew TTS voice installed. */
export function NoHebrewVoiceBanner({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div role="status" className="fade-in mx-3 mb-3 flex items-start gap-3 rounded-2xl border border-line bg-surface p-3 ps-4">
      <Info aria-hidden size={20} className="mt-0.5 shrink-0 text-accent" />
      <p className="flex-1 text-[15px] leading-relaxed">
        <strong className="block">לא נמצא קול עברי במכשיר</strong>
        ההקראה תישמע לא נכון עד שתתקינו קול עברי: {voiceInstallSteps()}
      </p>
      <button type="button" onClick={onDismiss} aria-label="סגירת ההודעה" className="grid size-11 shrink-0 place-items-center rounded-full">
        <X aria-hidden size={20} />
      </button>
    </div>
  );
}
