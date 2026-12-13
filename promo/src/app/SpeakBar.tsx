import { Square, Volume2 } from 'lucide-react';
import { C } from '../theme';
import { SpeakingWave } from './SpeakingWave';
import { TapRing } from './TapRing';

export const SpeakBar: React.FC<{ speaking: boolean; disabled: boolean; pulse?: number; tapAt?: number }> = ({
  speaking,
  disabled,
  pulse = 0,
  tapAt,
}) => {
  const inactive = !speaking && disabled;
  const bg = speaking ? C.fg : inactive ? C.surface2 : C.accent;
  const color = speaking ? C.bg : inactive ? C.muted : C.onAccent;
  return (
    <div style={{ padding: '4px 12px 34px' }}>
      <div
        style={{
          position: 'relative',
          display: 'flex',
          height: 64,
          width: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          borderRadius: 20,
          fontSize: 20,
          fontWeight: 700,
          background: bg,
          color,
          scale: String(1 + 0.04 * pulse),
          boxShadow:
            !speaking && !inactive
              ? `0 12px 32px -12px ${C.accent}, 0 0 0 ${10 * pulse}px rgba(255,122,69,${0.35 * pulse})`
              : 'none',
        }}
      >
        {speaking ? (
          <>
            <SpeakingWave />
            <span>עצירה</span>
            <Square size={18} fill="currentColor" strokeWidth={0} />
          </>
        ) : (
          <>
            <Volume2 size={26} strokeWidth={2.25} />
            <span>{disabled ? 'כתבו משהו כדי להשמיע' : 'השמעה'}</span>
          </>
        )}
        {tapAt !== undefined && <TapRing at={tapAt} size={72} />}
      </div>
    </div>
  );
};
