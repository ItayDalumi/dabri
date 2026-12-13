import { Composition } from 'remotion';
import { DURATION, Promo } from './Promo';
import { FPS } from './theme';

const SIZES = [
  { id: '9x16', width: 1080, height: 1920 },
  { id: '1x1', width: 1080, height: 1080 },
];

export const RemotionRoot: React.FC = () => (
  <>
    {SIZES.map((s) => (
      <Composition key={s.id} id={`DabriPromo${s.id}`} component={Promo} durationInFrames={DURATION} fps={FPS} width={s.width} height={s.height} defaultProps={{ music: true }} />
    ))}
    {SIZES.map((s) => (
      <Composition key={s.id} id={`DabriPromo${s.id}NoMusic`} component={Promo} durationInFrames={DURATION} fps={FPS} width={s.width} height={s.height} defaultProps={{ music: false }} />
    ))}
  </>
);
