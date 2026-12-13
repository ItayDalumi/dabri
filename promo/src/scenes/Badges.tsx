import { Audio } from '@remotion/media';
import { Gift, UserRoundX, WifiOff } from 'lucide-react';
import { AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { useLayout } from '../layout';
import { TL } from '../timeline';
import { C, FONT } from '../theme';

const BADGES = [
  { label: 'חינם', Icon: Gift },
  { label: 'בלי הרשמה', Icon: UserRoundX },
  { label: 'עובד בלי אינטרנט', Icon: WifiOff },
];

/** Three feature badges pop in. */
export const Badges: React.FC = () => {
  const f = useCurrentFrame();
  const { square } = useLayout();
  const fs = square ? 68 : 80;
  const D = TL.badges.dur;
  const out = interpolate(f, [0, 8, D - 10, D], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: C.bg, alignItems: 'center', justifyContent: 'center', opacity: out }}>
      <div dir="rtl" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: square ? 36 : 56, fontFamily: FONT }}>
        {BADGES.map(({ label, Icon }, i) => {
          const local = f - TL.badges.pops[i];
          const scale = interpolate(local, [0, 14], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.spring({ damping: 11, stiffness: 180 }),
          });
          return (
            <div
              key={label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                padding: square ? '26px 56px 30px' : '32px 64px 36px',
                borderRadius: 999,
                background: i === 0 ? C.accent : C.surface,
                color: i === 0 ? C.onAccent : C.fg,
                border: i === 0 ? 'none' : `3px solid ${C.line}`,
                fontSize: fs,
                fontWeight: 800,
                letterSpacing: '-0.02em',
                scale: String(scale),
                opacity: local < 0 ? 0 : 1,
                boxShadow: i === 0 ? `0 24px 60px -20px ${C.accent}` : '0 20px 50px -20px rgba(0,0,0,0.7)',
              }}
            >
              <Icon size={fs * 0.9} strokeWidth={2.4} color={i === 0 ? C.onAccent : C.accent} />
              {label}
            </div>
          );
        })}
      </div>
      {BADGES.map((b, i) => (
        <Sequence key={b.label} from={TL.badges.pops[i]} durationInFrames={6} layout="none">
          <Audio src={staticFile('audio/pop.wav')} volume={0.6} />
        </Sequence>
      ))}
      <Sequence from={TL.badges.n5} layout="none">
        <Audio src={staticFile('vo/n5.wav')} />
      </Sequence>
    </AbsoluteFill>
  );
};
