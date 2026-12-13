import { Square, Volume2 } from 'lucide-react';
import { SpeakingWave } from './SpeakingWave';

interface Props {
  speaking: boolean;
  disabled: boolean;
  unsupported: boolean;
  onSpeak: () => void;
  onStop: () => void;
}

export function SpeakBar({ speaking, disabled, unsupported, onSpeak, onStop }: Props) {
  const label = unsupported ? 'הדפדפן לא תומך בהקראה' : speaking ? 'עצירה' : 'השמעה';
  return (
    <div className="px-3 pt-2 pb-[max(env(safe-area-inset-bottom),0.75rem)]">
      <button
        type="button"
        onClick={speaking ? onStop : onSpeak}
        disabled={!speaking && (disabled || unsupported)}
        aria-live="polite"
        className="flex h-[76px] w-full items-center justify-center gap-3 rounded-[28px] bg-accent text-2xl font-black text-on-accent shadow-[0_8px_30px_-10px_var(--accent)] transition-[transform,opacity] duration-150 active:scale-[0.98] disabled:opacity-40 disabled:shadow-none"
      >
        {speaking ? (
          <>
            <SpeakingWave />
            <span>{label}</span>
            <Square aria-hidden size={24} fill="currentColor" />
          </>
        ) : (
          <>
            <Volume2 aria-hidden size={32} strokeWidth={2.5} />
            <span>{label}</span>
          </>
        )}
      </button>
    </div>
  );
}
