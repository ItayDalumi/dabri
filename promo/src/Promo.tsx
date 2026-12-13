import { Audio } from '@remotion/media';
import { AbsoluteFill, Sequence, interpolate, staticFile } from 'remotion';
import { useFontsReady } from './fonts';
import { Badges } from './scenes/Badges';
import { Cafe } from './scenes/Cafe';
import { Cta } from './scenes/Cta';
import { Outro } from './scenes/Outro';
import { PhoneDemo } from './scenes/PhoneDemo';
import { TypeIntro } from './scenes/TypeIntro';
import { C } from './theme';
import { TL } from './timeline';

export const DURATION = TL.total;
export type PromoProps = { music: boolean };

const MUSIC = 0.35; // background level (track mastered to -18 dBFS RMS)
const DUCKED = 0.14; // under any voice (~16 dB below the narrator)

/** Music level at a frame: ducks smoothly under every voice line. */
function musicVolume(f: number) {
  let v = MUSIC;
  for (const [a, b] of TL.voice) {
    const d = interpolate(f, [a - 6, a, b, b + 10], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    v = Math.min(v, MUSIC - (MUSIC - DUCKED) * d);
  }
  return v * interpolate(f, [TL.total - 20, TL.total], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
}

/** Dabri promo. Works at 1080×1920 (9:16) and 1080×1080 (1:1); `music: false` leaves room for a Reels track. */
export const Promo: React.FC<PromoProps> = ({ music }) => {
  useFontsReady();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Sequence name="Hook · typing" from={TL.intro.from} durationInFrames={TL.intro.dur}>
        <TypeIntro />
      </Sequence>
      <Sequence name="Café" from={TL.cafe.from} durationInFrames={TL.cafe.dur + 10}>
        <Cafe />
      </Sequence>
      <Sequence name="App demo" from={TL.phone.from} durationInFrames={TL.phone.dur}>
        <PhoneDemo />
      </Sequence>
      <Sequence name="Badges" from={TL.badges.from} durationInFrames={TL.badges.dur}>
        <Badges />
      </Sequence>
      <Sequence name="Logo" from={TL.outro.from} durationInFrames={TL.outro.dur + 6}>
        <Outro />
      </Sequence>
      <Sequence name="Call to action" from={TL.cta.from} durationInFrames={TL.cta.dur}>
        <Cta />
      </Sequence>
      {music && <Audio src={staticFile('audio/music.wav')} volume={musicVolume} />}
    </AbsoluteFill>
  );
};
