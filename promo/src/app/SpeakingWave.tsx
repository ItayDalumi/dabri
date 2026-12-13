import { useCurrentFrame, useVideoConfig } from 'remotion';

/** Frame-driven version of the app's CSS `.wave` (5 bars, 900ms, 6→24px). */
export const SpeakingWave: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (frame / fps) * 1000;
  const delays = [0, -750, -600, -450, -300];
  return (
    <span style={{ display: 'flex', height: 24, alignItems: 'center', gap: 3 }}>
      {delays.map((d, i) => {
        const p = (((t - d) % 900) + 900) % 900 / 900;
        const h = 6 + 18 * (0.5 - 0.5 * Math.cos(2 * Math.PI * p));
        return <span key={i} style={{ display: 'block', width: 4, height: h, borderRadius: 2, background: 'currentColor' }} />;
      })}
    </span>
  );
};
