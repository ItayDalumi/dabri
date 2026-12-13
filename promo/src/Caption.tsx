import { Volume2 } from 'lucide-react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { useLayout } from './layout';
import { C, FONT } from './theme';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/**
 * Burned-in caption (for muted autoplay). Words pop in one by one across `reveal` frames,
 * roughly following the voice. `voice` = a line spoken by the phone (orange pill).
 */
export const Caption: React.FC<{ text: string; dur: number; voice?: boolean; reveal?: number; starts?: number[] }> = ({ text, dur, voice, reveal, starts }) => {
  const f = useCurrentFrame();
  const { cap, square } = useLayout();
  const ease = Easing.bezier(0.16, 1, 0.3, 1);
  const opacity = interpolate(f, [0, 6, dur - 8, dur], [0, 1, 1, 0], clamp);
  const words = text.split(' ');
  const span = reveal ?? Math.min(dur * 0.6, words.length * 5);
  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        left: cap.left,
        top: cap.top,
        width: cap.width,
        height: cap.height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT,
        opacity,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          fontSize: voice ? cap.fontSize * 0.9 : cap.fontSize,
          fontWeight: 800,
          lineHeight: 1.15,
          letterSpacing: '-0.02em',
          textAlign: 'center',
          textWrap: 'balance',
          scale: voice ? String(interpolate(f, [0, 10], [0.85, 1], { ...clamp, easing: Easing.spring({ damping: 12 }) })) : '1',
          ...(voice
            ? { background: C.accent, color: C.onAccent, borderRadius: square ? 44 : 999, padding: square ? '24px 36px 28px' : '18px 40px 22px' }
            : { color: C.fg, textShadow: '0 6px 30px rgba(0,0,0,0.7)' }),
        }}
      >
        {voice && <Volume2 size={cap.fontSize * 0.8} strokeWidth={2.5} style={{ flexShrink: 0 }} />}
        <span>
          {words.map((w, i) => {
            const at = voice ? 0 : starts?.[i] !== undefined ? Math.max(0, starts[i] - 2) : (i / Math.max(1, words.length)) * span;
            const k = interpolate(f, [at, at + 8], [0, 1], { ...clamp, easing: ease });
            return (
              <span key={i}>
                <span style={{ display: 'inline-block', opacity: k, translate: `0px ${(1 - k) * 24}px` }}>{w}</span>
                {i < words.length - 1 ? ' ' : ''}
              </span>
            );
          })}
        </span>
      </div>
    </div>
  );
};
