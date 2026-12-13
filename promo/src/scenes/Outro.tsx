import { Audio } from '@remotion/media';
import { AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Logo } from '../app/Logo';
import { useLayout } from '../layout';
import { TL, voFrames } from '../timeline';
import { C, FONT } from '../theme';

/** Logo, wordmark and tagline; the narrator says «דברי. כותבים, והטלפון מדבר.» */
export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const { square } = useLayout();
  const ease = Easing.bezier(0.16, 1, 0.3, 1);
  const k = (a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const logoIn = interpolate(f, [0, 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.spring({ damping: 12, stiffness: 160 }),
  });
  const talking = f >= TL.outro.n6 && f < TL.outro.n6 + voFrames('n6');
  const bars = [0, 1, 2, 3].map((i) => (talking ? 0.55 + 0.45 * Math.abs(Math.sin((f + i * 3) / 2.6)) : 1));
  const s = square ? 0.8 : 1;
  return (
    <AbsoluteFill style={{ background: C.bg, alignItems: 'center', justifyContent: 'center', fontFamily: FONT }}>
      <AbsoluteFill style={{ background: 'radial-gradient(50% 35% at 50% 45%, rgba(255,122,69,0.18), transparent 70%)' }} />
      <div dir="rtl" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 * s, textAlign: 'center' }}>
        <div style={{ scale: String(logoIn) }}>
          <Logo height={260 * s} barScale={bars} />
        </div>
        <div style={{ fontSize: 170 * s, fontWeight: 800, lineHeight: 1, letterSpacing: '-0.03em', color: C.fg, opacity: k(4, 14) }}>דברי</div>
        <div
          style={{
            fontSize: 68 * s,
            fontWeight: 700,
            color: C.fg,
            maxWidth: 900,
            lineHeight: 1.2,
            opacity: k(12, 24),
            translate: `0px ${(1 - k(12, 24)) * 24}px`,
          }}
        >
          כותבים, <span style={{ color: C.accent }}>והטלפון מדבר.</span>
        </div>
      </div>
      <Audio src={staticFile('audio/chime.wav')} volume={0.3} />
      <Sequence from={TL.outro.n6} layout="none">
        <Audio src={staticFile('vo/n6.wav')} />
      </Sequence>
    </AbsoluteFill>
  );
};
