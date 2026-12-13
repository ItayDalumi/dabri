import { Audio } from '@remotion/media';
import { Heart, MousePointerClick } from 'lucide-react';
import { AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Logo } from '../app/Logo';
import { useLayout } from '../layout';
import { C, FONT } from '../theme';
import { TL } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** End card: try-it call to action, the link, and a share prompt (drives organic reach). */
export const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const { square } = useLayout();
  const s = square ? 0.78 : 1;
  const ease = Easing.bezier(0.16, 1, 0.3, 1);
  const k = (a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });
  const pop = interpolate(f, [10, 24], [0, 1], { ...clamp, easing: Easing.spring({ damping: 10, stiffness: 170 }) });
  const breathe = 1 + 0.03 * Math.sin(Math.max(0, f - 24) / 5);
  const click = (f - 34) % 45;
  return (
    <AbsoluteFill style={{ background: C.bg, alignItems: 'center', justifyContent: 'center', fontFamily: FONT, opacity: k(0, 8) }}>
      <AbsoluteFill style={{ background: 'radial-gradient(55% 40% at 50% 50%, rgba(255,122,69,0.22), transparent 70%)' }} />
      <div dir="rtl" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44 * s, textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 * s, opacity: k(0, 10) }}>
          <Logo height={84 * s} />
          <span style={{ fontSize: 76 * s, fontWeight: 800, color: C.fg, letterSpacing: '-0.03em' }}>דברי</span>
        </div>
        <div
          style={{
            fontSize: 120 * s,
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: '-0.03em',
            color: C.fg,
            opacity: k(4, 14),
            translate: `0px ${(1 - k(4, 14)) * 30}px`,
          }}
        >
          נסו עכשיו,
          <br />
          <span style={{ color: C.accent }}>בחינם.</span>
        </div>
        <div style={{ position: 'relative', scale: String(pop * breathe) }}>
          <div
            dir="ltr"
            style={{
              fontSize: 58 * s,
              fontWeight: 700,
              color: C.onAccent,
              background: C.accent,
              borderRadius: 999,
              padding: `${22 * s}px ${54 * s}px ${26 * s}px`,
              boxShadow: `0 24px 70px -18px ${C.accent}`,
            }}
          >
            dabri-iota.vercel.app
          </div>
          {f > 34 && (
            <MousePointerClick
              size={86 * s}
              color={C.fg}
              strokeWidth={2}
              style={{
                position: 'absolute',
                right: -30 * s,
                bottom: -60 * s,
                scale: String(click < 6 ? 0.85 : 1),
                filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.6))',
              }}
            />
          )}
        </div>
        <div style={{ fontSize: 40 * s, fontWeight: 500, color: C.muted, opacity: k(16, 26), lineHeight: 1.3 }}>
          עובד בכל טלפון, ישר מהדפדפן
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            fontSize: 44 * s,
            fontWeight: 700,
            color: C.fg,
            opacity: k(30, 42),
            translate: `0px ${(1 - k(30, 42)) * 20}px`,
            borderTop: `2px solid ${C.line}`,
            paddingTop: 34 * s,
          }}
        >
          <Heart size={42 * s} color={C.accent} fill={C.accent} />
          מכירים מישהו שזה יעזור לו? שתפו.
        </div>
      </div>
      <Sequence from={TL.cta.n7} layout="none">
        <Audio src={staticFile('vo/n7.wav')} />
      </Sequence>
      <Sequence from={10} durationInFrames={6} layout="none">
        <Audio src={staticFile('audio/pop.wav')} volume={0.5} />
      </Sequence>
    </AbsoluteFill>
  );
};
