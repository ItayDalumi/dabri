import { interpolate, useCurrentFrame } from 'remotion';

/** Finger-tap indicator rendered inside the tapped control. `at` = frame of the tap. */
export const TapRing: React.FC<{ at: number; size?: number }> = ({ at, size = 56 }) => {
  const f = useCurrentFrame() - at;
  if (f < -8 || f > 16) return null;
  const opacity = interpolate(f, [-8, 0, 6, 16], [0, 0.9, 0.6, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const scale = interpolate(f, [-8, 0, 16], [1.3, 0.8, 1.6], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <span
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: size,
        height: size,
        marginLeft: -size / 2,
        marginTop: -size / 2,
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.35)',
        border: '3px solid rgba(255,255,255,0.9)',
        opacity,
        scale: String(scale),
        pointerEvents: 'none',
        zIndex: 5,
      }}
    />
  );
};
