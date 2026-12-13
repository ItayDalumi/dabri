import { Audio } from '@remotion/media';
import { AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { PHRASES, chipWidth, offsetToEnd } from '../app/phrases';
import { PHONE_H, PHONE_W, Phone, type PhoneState } from '../app/Phone';
import { Caption } from '../Caption';
import { useFontsReady } from '../fonts';
import { useLayout } from '../layout';
import { C } from '../theme';
import { NARRATION, TL, wordFrames } from '../timeline';

// Local frames of this scene, generated from the voice durations (scripts/timeline.mjs).
export const T = TL.phone.local;
export const CAFE_TEXT = 'אפשר קפה הפוך?';
const TODA = 'תודה רבה';
const PHONE_WIDTH = 390;

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);

/** 6–20s: the app in use — type, speak, flip toward the listener, quick phrases. */
export const PhoneDemo: React.FC = () => {
  const f = useCurrentFrame();
  const ready = useFontsReady();
  const L = useLayout();
  if (!ready) return null;

  const typed = Math.max(0, Math.min(CAFE_TEXT.length, Math.floor((f - T.typeStart) / T.perChar) + 1));
  const afterPhrase = f >= T.phraseTap;
  const text = afterPhrase ? TODA : f < T.typeStart ? '' : CAFE_TEXT.slice(0, typed);
  const typing = f < T.typeEnd + 4;

  const flipped = f >= T.flipTap && f < T.back[0];
  const textRotate =
    f < T.back[0] ? interpolate(f, T.textFlip, [0, 180], { ...clamp, easing: Easing.out(Easing.cubic) }) : interpolate(f, T.back, [180, 0], { ...clamp, easing: inOut });
  const phoneRotate =
    f < T.back[0] ? interpolate(f, T.phoneRot, [0, 180], { ...clamp, easing: inOut }) : interpolate(f, T.back, [180, 0], { ...clamp, easing: inOut });

  const maxScroll = offsetToEnd(8) + 28 - PHONE_WIDTH;
  const todaScroll = Math.max(0, offsetToEnd(1) - chipWidth(PHRASES[1]) / 2 - PHONE_WIDTH / 2);
  const phraseScroll =
    f < T.scrollBack[0]
      ? interpolate(f, T.scrollOut, [0, maxScroll], { ...clamp, easing: inOut })
      : interpolate(f, T.scrollBack, [maxScroll, todaScroll], { ...clamp, easing: inOut });

  const pulse = f >= T.pulse[0] && f < T.speakTap ? 0.5 - 0.5 * Math.cos(((f - T.pulse[0]) / 12) * 2 * Math.PI) : 0;
  const speaking = (f >= T.speak[0] && f < T.speak[1]) || (f >= T.speak2[0] && f < T.speak2[1]);

  const s: PhoneState = {
    text,
    caret: !afterPhrase && f < T.speakTap && (typing || Math.floor(f / 15) % 2 === 0),
    flipped,
    textRotate,
    flipTapAt: T.flipTap,
    speaking,
    speakPulse: pulse,
    speakTapAt: T.speakTap,
    phraseScroll,
    phraseTapIndex: 1,
    phraseTapAt: T.phraseTap,
    phraseActive: afterPhrase ? 1 : undefined,
  };

  const slide = interpolate(f, [0, 26], [1, 0], { ...clamp, easing: ease });
  const exit = interpolate(f, T.exit, [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const glow = 0.5 + 0.5 * Math.sin(f / 20);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: C.bg, opacity: interpolate(f, [0, 12], [0, 1], clamp) }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 45% at ${L.square ? '28%' : '50%'} 60%, rgba(255,122,69,${0.1 + 0.05 * glow}), transparent 70%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: L.phoneCx - PHONE_W / 2,
          top: L.phoneCy - PHONE_H / 2,
          width: PHONE_W,
          height: PHONE_H,
          scale: String(L.phoneScale * (1 - 0.25 * exit)),
          rotate: `${phoneRotate}deg`,
          translate: `0px ${slide * (L.height + 200) + exit * 80}px`,
          opacity: 1 - exit,
        }}
      >
        <Phone s={s} />
      </div>

      {/* Burned-in captions: narrator lines (kinetic) and the phone's own speech (orange pill) */}
      <Sequence from={T.n2} durationInFrames={T.speak[0] - T.n2 - 4} layout="none">
        <Caption text={NARRATION.n2} dur={T.speak[0] - T.n2 - 4} starts={wordFrames('n2')} />
      </Sequence>
      <Sequence from={T.speak[0]} durationInFrames={T.speak[1] - T.speak[0] + 8} layout="none">
        <Caption text={CAFE_TEXT} dur={T.speak[1] - T.speak[0] + 8} voice />
      </Sequence>
      <Sequence from={T.n3} durationInFrames={T.back[1] - T.n3} layout="none">
        <Caption text={NARRATION.n3} dur={T.back[1] - T.n3} starts={wordFrames('n3')} />
      </Sequence>
      <Sequence from={T.n4} durationInFrames={T.speak2[0] - T.n4 - 2} layout="none">
        <Caption text={NARRATION.n4} dur={T.speak2[0] - T.n4 - 2} starts={wordFrames('n4')} />
      </Sequence>
      <Sequence from={T.speak2[0]} durationInFrames={T.speak2[1] - T.speak2[0] + 8} layout="none">
        <Caption text={TODA} dur={T.speak2[1] - T.speak2[0] + 8} voice />
      </Sequence>

      {/* Sound */}
      <Sequence from={4} durationInFrames={25} layout="none">
        <Audio src={staticFile('audio/whoosh.wav')} volume={0.35} />
      </Sequence>
      {Array.from(CAFE_TEXT).map((ch, i) =>
        ch === ' ' ? null : (
          <Sequence key={i} from={T.typeStart + i * T.perChar} durationInFrames={4} layout="none">
            <Audio src={staticFile('audio/key.wav')} volume={0.35} />
          </Sequence>
        ),
      )}
      <Sequence from={T.n2} layout="none">
        <Audio src={staticFile('vo/n2.wav')} />
      </Sequence>
      <Sequence from={T.speakTap} durationInFrames={5} layout="none">
        <Audio src={staticFile('audio/tap.wav')} volume={0.5} />
      </Sequence>
      <Sequence from={T.cafeVoice} layout="none">
        <Audio src={staticFile('vo/cafe.wav')} />
      </Sequence>
      <Sequence from={T.flipTap} durationInFrames={5} layout="none">
        <Audio src={staticFile('audio/tap.wav')} volume={0.5} />
      </Sequence>
      <Sequence from={T.whoosh} durationInFrames={22} layout="none">
        <Audio src={staticFile('audio/whoosh.wav')} volume={0.6} />
      </Sequence>
      <Sequence from={T.n3} layout="none">
        <Audio src={staticFile('vo/n3.wav')} />
      </Sequence>
      <Sequence from={T.back[0] - 2} durationInFrames={22} layout="none">
        <Audio src={staticFile('audio/whoosh.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={T.n4} layout="none">
        <Audio src={staticFile('vo/n4.wav')} />
      </Sequence>
      <Sequence from={T.phraseTap} durationInFrames={5} layout="none">
        <Audio src={staticFile('audio/tap.wav')} volume={0.5} />
      </Sequence>
      <Sequence from={T.todaVoice} layout="none">
        <Audio src={staticFile('vo/toda.wav')} />
      </Sequence>
    </AbsoluteFill>
  );
};
