import { Audio } from '@remotion/media';
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT } from '../theme';

export const INTRO_TEXT = 'אני לא יכול/ה לדבר.';
const START = 4;
const PER = 3;

/** 0–3s: black screen, a blinking cursor types the opening line. */
export const TypeIntro: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.min(INTRO_TEXT.length, Math.floor((f - START) / PER) + 1));
  const typing = f >= START && n < INTRO_TEXT.length;
  const caretOn = typing || Math.floor(f / 12) % 2 === 0;
  const out = interpolate(f, [80, 90], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: '#000', alignItems: 'center', justifyContent: 'center' }}>
      <div dir="rtl" style={{ fontFamily: FONT, fontSize: 92, fontWeight: 700, color: C.fg, letterSpacing: '-0.02em', opacity: out, whiteSpace: 'nowrap' }}>
        {INTRO_TEXT.slice(0, n)}
        <span
          style={{
            display: 'inline-block',
            width: 8,
            height: 96,
            marginInlineStart: 8,
            verticalAlign: 'middle',
            borderRadius: 3,
            background: C.accent,
            opacity: caretOn ? 1 : 0,
          }}
        />
      </div>
      {Array.from(INTRO_TEXT)
        .map((ch, i) => ({ ch, i }))
        .filter(({ ch }) => ch !== ' ')
        .map(({ i }) => (
          <Sequence key={i} from={START + i * PER} durationInFrames={4} layout="none">
            <Audio src={staticFile('audio/key.wav')} volume={0.55} />
          </Sequence>
        ))}
    </AbsoluteFill>
  );
};
