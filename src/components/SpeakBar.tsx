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
  const idleLabel = unsupported ? 'הדפדפן לא תומך בהקראה' : disabled ? 'כתבו משהו כדי להשמיע' : 'השמעה';
  const inactive = !speaking && (disabled || unsupported);

  return (
    <div className="px-3 pt-1 pb-[max(env(safe-area-inset-bottom),0.75rem)]">
      <button
        type="button"
        onClick={speaking ? onStop : onSpeak}
        disabled={inactive}
        aria-live="polite"
        className={`relative flex h-16 w-full items-center justify-center gap-3 rounded-[20px] text-xl font-bold transition-[transform,background-color,color] duration-150 active:scale-[0.98] ${
          speaking
            ? 'bg-fg text-bg'
            : inactive
              ? 'bg-surface-2 text-muted'
              : 'bg-accent text-on-accent shadow-[0_12px_32px_-12px_var(--accent)]'
        }`}
      >
        {speaking ? (
          <>
            <SpeakingWave />
            <span>עצירה</span>
            <Square aria-hidden size={18} fill="currentColor" strokeWidth={0} />
          </>
        ) : (
          <>
            <Volume2 aria-hidden size={26} strokeWidth={2.25} />
            <span>{idleLabel}</span>
          </>
        )}
      </button>
    </div>
  );
}
